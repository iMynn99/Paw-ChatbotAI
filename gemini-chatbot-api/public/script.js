const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = form.querySelector('button[type="submit"]');

// Simpan riwayat percakapan untuk dikirim kembali ke API sebagai konteks
let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tambahkan pesan user ke UI dan riwayat
  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });

  input.value = '';

  // Nonaktifkan input dan tombol saat menunggu respon (Fitur Aman dari Kode 1)
  input.disabled = true;
  submitBtn.disabled = true;

  // 2. Tampilkan pesan bot sementara "Thinking..."
  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    // 3. Kirim riwayat percakapan ke backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    const data = await response.json();

    // 4. Validasi respon (Lebih aman menangkap pesan error asli dari backend)
    if (response.ok && data.result) {
      // Ganti teks "Thinking..." dengan balasan asli dari AI
      thinkingMessage.textContent = data.result;

      // WAJIB menggunakan 'bot', nanti backend yang bertugas mengubahnya ke 'model'
      conversation.push({ role: 'bot', text: data.result });
    } else {
      // Menampilkan pesan error spesifik dari backend (seperti API key tidak valid, dll)
      thinkingMessage.textContent = data.error || 'Failed to get response from server.';
    }
  } catch (error) {
    // Penanganan jika server mati total
    thinkingMessage.textContent = 'Sorry, no response received.';
    console.error('Error fetching chat:', error);
  } finally {
    // Aktifkan kembali UI setelah proses selesai
    input.disabled = false;
    submitBtn.disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Mengembalikan elemen agar bisa diperbarui nanti
}

