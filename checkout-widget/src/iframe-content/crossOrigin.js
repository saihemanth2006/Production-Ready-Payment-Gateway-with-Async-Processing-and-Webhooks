// In iframe (checkout page)
export function sendMessageToParent(type, data) {
  window.parent.postMessage({
    type: type, // 'payment_success', 'payment_failed', 'close_modal'
    data: data
  }, '*');
}