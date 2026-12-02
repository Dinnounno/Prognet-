const form = document.querySelector('#form-tanam');
const hasil = document.querySelector('#hasil');

form.addEventListener('submit', function (event) {
    event.preventDefault();

    const tanaman = document.querySelector('#tanaman').value;
    const tanggal = document.querySelector('#tanggal').value;

    hasil.textContent = `Rencana dibuat: tanam ${tanaman} mulai ${tanggal}.`;
});