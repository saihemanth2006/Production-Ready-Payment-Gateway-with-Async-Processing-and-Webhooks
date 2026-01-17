// Modal-specific styles and logic
import './styles.css';

export function createModal(content) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      ${content}
      <button class="close-button">×</button>
    </div>
  `;

  modal.querySelector('.close-button').addEventListener('click', () => {
    document.body.removeChild(modal);
  });

  document.body.appendChild(modal);
}