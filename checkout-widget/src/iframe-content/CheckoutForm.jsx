import React from 'react';
import ReactDOM from 'react-dom';

function CheckoutForm() {
  const handleSubmit = (event) => {
    event.preventDefault();

    // Simulate payment success or failure
    const isSuccess = Math.random() > 0.5;

    if (isSuccess) {
      window.parent.postMessage({
        type: 'payment.success',
        data: { paymentId: 'pay_' + Math.random().toString(36).substr(2, 9) },
      }, '*');
    } else {
      window.parent.postMessage({
        type: 'payment.failure',
        data: { error: 'Payment failed due to insufficient funds' },
      }, '*');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Checkout</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Card Number:
          <input type="text" name="cardNumber" required />
        </label>
        <br />
        <label>
          Expiry Date:
          <input type="text" name="expiryDate" placeholder="MM/YY" required />
        </label>
        <br />
        <label>
          CVV:
          <input type="text" name="cvv" required />
        </label>
        <br />
        <button type="submit">Pay</button>
      </form>
    </div>
  );
}

ReactDOM.render(<CheckoutForm />, document.getElementById('root'));