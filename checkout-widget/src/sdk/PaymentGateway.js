class PaymentGateway {
  constructor(options) {
    if (!options.key || !options.orderId || !options.onSuccess || !options.onFailure) {
      throw new Error('Missing required options: key, orderId, onSuccess, onFailure');
    }

    this.key = options.key;
    this.orderId = options.orderId;
    this.onSuccess = options.onSuccess;
    this.onFailure = options.onFailure;
    this.onClose = options.onClose || function () {};

    this.modal = null;
    this.iframe = null;
  }

  open() {
    // Create modal overlay
    this.modal = document.createElement('div');
    this.modal.id = 'payment-gateway-modal';
    this.modal.setAttribute('data-test-id', 'payment-modal');
    this.modal.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-content">
          <iframe 
            data-test-id="payment-iframe"
            src="http://localhost:3001/checkout?order_id=${this.orderId}&embedded=true"
            frameborder="0"
            allowfullscreen
          ></iframe>
          <button 
            data-test-id="close-modal-button" 
            class="close-button"
          >
            ×
          </button>
        </div>
      </div>
    `;

    // Append modal to body
    document.body.appendChild(this.modal);

    // Add event listener for close button
    this.modal.querySelector('.close-button').addEventListener('click', () => {
      this.close();
    });
  }

  close() {
    if (this.modal) {
      document.body.removeChild(this.modal);
      this.modal = null;
      this.onClose();
    }
  }

  handleMessage(event) {
    if (event.origin !== 'http://localhost:3001') return; // Replace with production domain

    const { type, data } = event.data;

    if (type === 'payment.success') {
      this.onSuccess(data);
      this.close();
    } else if (type === 'payment.failure') {
      this.onFailure(data);
      this.close();
    }
  }
}

// Expose globally
window.PaymentGateway = PaymentGateway;

// Add cross-origin communication listener
window.addEventListener('message', function(event) {
  if (event.origin !== 'http://localhost:3001') return; // Replace with production domain

  const { type, data } = event.data;

  if (type === 'payment_success') {
    this.onSuccess(data);
    this.close();
  } else if (type === 'payment_failed') {
    this.onFailure(data);
    this.close();
  }
});