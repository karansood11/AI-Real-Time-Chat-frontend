class PaymentService {
  constructor() {
    this._scriptLoaded = false;
  }

  async _loadRazorpayScript() {
    if (this._scriptLoaded || typeof window === 'undefined') return;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        this._scriptLoaded = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Razorpay script'));
      document.head.appendChild(script);
    });
  }

  /**
   * Full payment flow: create order → open checkout → verify.
   * @param {object} user - { name, email }
   * @param {string} authToken - Bearer token for backend calls
   * @param {function} onSuccess - called with { isPremium: true } on success
   */
  async initiatePayment(user, authToken, onSuccess) {
    await this._loadRazorpayScript();

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

    // 1. Create order
    const orderRes = await fetch(`${backendUrl}/api/payment/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (!orderRes.ok) {
      const err = await orderRes.json();
      throw new Error(err.error || 'Failed to create order');
    }

    const { orderId, amount, currency, keyId } = await orderRes.json();

    // 2. Open Razorpay checkout
    return new Promise((resolve, reject) => {
      const options = {
        key: keyId,
        amount,
        currency,
        name: 'AI Chat Premium',
        description: 'Unlock AI Reply Suggestions',
        order_id: orderId,
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: '#60a5fa' },
        handler: async (response) => {
          try {
            // 3. Verify payment on backend
            const verifyRes = await fetch(`${backendUrl}/api/payment/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${authToken}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) {
              const err = await verifyRes.json();
              throw new Error(err.error || 'Payment verification failed');
            }

            const data = await verifyRes.json();
            if (onSuccess) onSuccess(data);
            resolve(data);
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled')),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  }
}

const paymentService = new PaymentService();
export default paymentService;
