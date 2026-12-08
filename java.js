/*Data master*/
const DOCTORS_DATA = [
  { name: 'dr. Soobin Pratama', category: 'Poli Anak', schedule: 'Senin 07.00 - 13.00', status: 'Bertugas' },
  { name: 'drg. Yeonjun Bumihara', category: 'Poli Gigi', schedule: 'Kamis 08.00 - 15.00', status: 'Bertugas' },
  { name: 'dr. Beomgyu Wijaya', category: 'Poli Umum', schedule: 'Selasa 09.00 - 15.00', status: 'Bertugas' },
  { name: 'dr. Taehyun Saputra', category: 'Poli Umum', schedule: 'Rabu 08.00 - 14.00', status: 'Bertugas' },
  { name: 'drg. Huening Kai', category: 'Poli Gigi', schedule: 'Jumat 08.00 - 14.00', status: 'Bertugas' }
];

const CLINIC_INFO_ITEMS = [
  { title: 'Jam Operasional Poli Umum', desc: 'Buka setiap hari pukul 07.30 - 21.00 WIB', target: '#informasi' },
  { title: 'IGD & Persalinan 24 Jam', desc: 'Layanan gawat darurat siap 24 jam nonstop', target: '#kontak' },
  { title: 'Cek Gula Darah & Tensi Gratis', desc: 'Setiap Sabtu pagi pukul 07.00 WIB di halaman klinik', target: '#informasi' },
  { title: 'Info Cuti dr. Ahmad Fauzi, Sp.PD', desc: 'Cuti Kamis-Jumat, dialihkan ke dr. Nadya Putri, Sp.PD', target: '#dokter' }
];

/*aplikasi dan penyimpanan browser*/
const STORAGE_KEYS = {
  REGISTRATIONS: 'ksb_registrations_v1',
  REMINDERS: 'ksb_reminders_v1',
  FEEDBACKS: 'ksb_feedbacks_v1',
  LATEST_TICKET: 'ksb_latest_ticket'
};

let registrations = JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATIONS)) || [];
let customReminders = JSON.parse(localStorage.getItem(STORAGE_KEYS.REMINDERS)) || [];
let feedbacks = JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACKS)) || [];
let displayedDate = new Date();

/*notifikasi dan jam real time*/
function showToast(title, message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  const borderClass = type === 'warning' ? 'border-clinic-peach' : 'border-clinic-teal';
  const iconHtml = type === 'warning'
    ? '<i class="fa-solid fa-circle-exclamation text-amber-600 text-lg"></i>'
    : '<i class="fa-solid fa-circle-check text-clinic-teal text-lg"></i>';

  toast.className = `pointer-events-auto bg-white border-l-4 ${borderClass} rounded-2xl p-4 shadow-xl flex items-start gap-3 transition-all duration-300 transform translate-y-2 opacity-0`;
  toast.innerHTML = `
    <div class="mt-0.5">${iconHtml}</div>
    <div class="flex-1">
      <h4 class="font-heading font-bold text-sm text-clinic-ink">${title}</h4>
      <p class="text-xs text-clinic-muted mt-0.5 leading-relaxed">${message}</p>
    </div>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

function updateLiveClock() {
  const now = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
  const el = document.getElementById('liveClockText');
  if (el) el.textContent = now.toLocaleDateString('id-ID', options) + ' WIB';
}

/*navigasi mobile dan quick search*/
function initNavigationAndSearch() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileMenuDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => mobileDrawer.classList.toggle('hidden'));
  }

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => mobileDrawer.classList.add('hidden'));
  });

  const searchInput = document.getElementById('quickSearchInput');
  const searchResults = document.getElementById('quickSearchResults');
  const clearBtn = document.getElementById('clearSearchBtn');
  if (!searchInput || !searchResults || !clearBtn) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    clearBtn.classList.toggle('hidden', query.length === 0);

    if (!query) {
      searchResults.classList.add('hidden');
      return;
    }

    const matchedDoctors = DOCTORS_DATA.filter(d =>
      d.name.toLowerCase().includes(query) ||
      d.category.toLowerCase().includes(query) ||
      d.status.toLowerCase().includes(query)
    );

    const matchedInfos = CLINIC_INFO_ITEMS.filter(info =>
      info.title.toLowerCase().includes(query) ||
      info.desc.toLowerCase().includes(query)
    );

    let html = '';
    if (matchedDoctors.length === 0 && matchedInfos.length === 0) {
      html = `<div class="p-4 text-center text-xs text-clinic-muted">Tidak ditemukan hasil untuk "<strong>${e.target.value}</strong>"</div>`;
    } else {
      if (matchedDoctors.length > 0) {
        html += `<div class="px-3 py-1.5 text-[11px] font-bold uppercase text-clinic-teal">Dokter & Poli</div>`;
        matchedDoctors.forEach(doc => {
          html += `
            <a href="#dokter" onclick="closeSearchDropdown()" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-clinic-bg transition">
              <div>
                <p class="font-heading font-semibold text-xs text-clinic-ink">${doc.name}</p>
                <p class="text-[11px] text-clinic-muted">${doc.category} • ${doc.schedule}</p>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-clinic-mint/50 text-clinic-ink font-semibold">
                ${doc.status}
              </span>
            </a>
          `;
        });
      }
      if (matchedInfos.length > 0) {
        html += `<div class="px-3 py-1.5 mt-1 text-[11px] font-bold uppercase text-clinic-teal border-t border-clinic-cream">Informasi Klinik</div>`;
        matchedInfos.forEach(info => {
          html += `
            <a href="${info.target}" onclick="closeSearchDropdown()" class="block p-2.5 rounded-xl hover:bg-clinic-bg transition">
              <p class="font-heading font-semibold text-xs text-clinic-ink">${info.title}</p>
              <p class="text-[11px] text-clinic-muted">${info.desc}</p>
            </a>
          `;
        });
      }
    }

    searchResults.innerHTML = html;
    searchResults.classList.remove('hidden');
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.classList.add('hidden');
    searchResults.classList.add('hidden');
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
      searchResults.classList.add('hidden');
    }
  });
}

function closeSearchDropdown() {
  const el = document.getElementById('quickSearchResults');
  if (el) el.classList.add('hidden');
}

/*slider dan sudut informasi klinik*/
function initInfoSlider() {
  const track = document.getElementById('infoSliderTrack');
  const dots = document.querySelectorAll('#sliderDots button');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const viewport = document.getElementById('infoSliderViewport');
  const counterEl = document.getElementById('infoSlideCounter');
  if (!track || dots.length === 0) return;

  let currentSlide = 0;
  const totalSlides = dots.length;

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => {
      dot.classList.toggle('w-6', i === currentSlide);
      dot.classList.toggle('bg-clinic-teal', i === currentSlide);
      dot.classList.toggle('w-2.5', i !== currentSlide);
      dot.classList.toggle('bg-clinic-peach', i !== currentSlide);
    });
    if (counterEl) {
      counterEl.textContent = `Informasi ${currentSlide + 1} dari ${totalSlides}`;
    }
  }

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  dots.forEach(dot => dot.addEventListener('click', () => goToSlide(Number(dot.dataset.slide))));

  let touchStartX = 0;
  viewport.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  viewport.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
  }, { passive: true });

  goToSlide(0);
  setInterval(() => goToSlide(currentSlide + 1), 30000);
}

/*form pendaftaran*/
function selectPoliAndScroll(poliName) {
  const poliSelect = document.getElementById('poliSelect');
  if (poliSelect) {
    poliSelect.value = poliName;
    populateDoctorsByPoli(poliName);
  }
  document.getElementById('pendaftaran').scrollIntoView({ behavior: 'smooth' });
  showToast('Poli Dipilih', `Formulir pendaftaran diatur ke ${poliName}.`);
}

function selectPatientTypeAndScroll(statusType) {
  document.querySelectorAll('input[name="patientStatus"]').forEach(r => { r.checked = (r.value === statusType); });
  updatePatientIdFieldLabel(statusType);
  document.getElementById('pendaftaran').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => document.getElementById('patientName').focus(), 450);
}

function updatePatientIdFieldLabel(statusType) {
  const label = document.getElementById('patientIdLabel');
  const input = document.getElementById('patientIdNumber');
  if (statusType === 'Lama') {
    label.textContent = 'No. Rekam Medis / NIK *';
    input.placeholder = 'Contoh: RM-2025089 atau NIK';
  } else {
    label.textContent = 'NIK (16 Digit) *';
    input.placeholder = 'Masukkan 16 digit NIK sesuai KTP/KK';
  }
}

function populateDoctorsByPoli(poliName) {
  const doctorSelect = document.getElementById('doctorSelect');
  if (!doctorSelect) return;
  const filtered = DOCTORS_DATA.filter(d => d.category === poliName);
  doctorSelect.innerHTML = filtered.map(doc => `<option value="${doc.name}">${doc.name} (${doc.status})</option>`).join('');
}

//logika antrean per poli
function generateQueueCode(poli, date) {
  const prefixMap = {
    'Poli Umum': 'A',
    'Poli Gigi': 'B',
    'Poli Anak': 'C',
    'Poli Kandungan': 'D',
    'Poli Penyakit Dalam': 'E'
  };
  const prefix = prefixMap[poli] || 'A';

  // Filter pendaftaran yang POLI dan TANGGAL KUNJUNGAN-nya sama
  const samePoliAndDate = registrations.filter(
    (item) => item.poli === poli && item.date === date
  );

  // Cari nomor urut tertinggi di tanggal & poli tersebut agar tidak bentrok
  let maxNumber = 0;
  samePoliAndDate.forEach((item) => {
    if (item.queueCode) {
      const parts = item.queueCode.split('-');
      const num = parseInt(parts[1], 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  });

  return `${prefix}-${String(maxNumber + 1).padStart(3, '0')}`;
}

//alur penyimpanan form
function initRegistrationForm() {
  const poliSelect = document.getElementById('poliSelect');
  const visitDateInput = document.getElementById('visitDate');
  const form = document.getElementById('registrationForm');
  if (!poliSelect || !visitDateInput || !form) return;

  const todayIso = new Date().toISOString().split('T')[0];
  visitDateInput.value = todayIso;
  visitDateInput.min = todayIso;

  populateDoctorsByPoli(poliSelect.value);
  poliSelect.addEventListener('change', (e) => populateDoctorsByPoli(e.target.value));
  document.querySelectorAll('input[name="patientStatus"]').forEach(radio => {
    radio.addEventListener('change', (e) => updatePatientIdFieldLabel(e.target.value));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const status = document.querySelector('input[name="patientStatus"]:checked').value;
    const name = document.getElementById('patientName').value.trim();
    const idNumber = document.getElementById('patientIdNumber').value.trim();
    const whatsapp = document.getElementById('patientWhatsapp').value.trim();
    const payment = document.getElementById('paymentMethod').value;
    const poli = poliSelect.value;
    const doctor = document.getElementById('doctorSelect').value;
    const date = visitDateInput.value;
    const note = document.getElementById('visitNote').value.trim();

    // Nomor antrean dihitung per Poli dan per Tanggal
    const queueCode = generateQueueCode(poli, date);
    const bookingCode = 'KSB-' + Math.floor(100000 + Math.random() * 900000);

    const newTicket = {
      id: Date.now().toString(),
      bookingCode,
      queueCode,
      status,
      name,
      idNumber,
      whatsapp,
      payment,
      poli,
      doctor,
      date,
      note: note || 'Pemeriksaan Rawat Jalan'
    };

    registrations.unshift(newTicket);
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));
    sessionStorage.setItem(STORAGE_KEYS.LATEST_TICKET, JSON.stringify(newTicket));

    // Pindah langsung ke halaman bukti tiket pendaftaran
    window.location.href = 'tiket.html';
  });
}

/*kalender pengingat*/
function formatIndoDate(isoStr) {
  if (!isoStr) return '-';
  const [y, m, d] = isoStr.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
}

function renderCalendar() {
  const labelEl = document.getElementById('calendarMonthLabel');
  const gridEl = document.getElementById('calendarDaysGrid');
  if (!labelEl || !gridEl) return;

  const year = displayedDate.getFullYear();
  const month = displayedDate.getMonth();
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  labelEl.textContent = `${monthNames[month]} ${year}`;

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().split('T')[0];

  const registeredDates = new Set(registrations.map(r => r.date));
  const reminderDates = new Set(customReminders.map(r => r.date));

  let cellsHtml = '<div></div>'.repeat(firstDayIndex);

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const hasBooking = registeredDates.has(dateStr);
    const hasReminder = reminderDates.has(dateStr);
    const isToday = dateStr === todayStr;

    let styleClass = hasBooking
      ? 'bg-clinic-teal text-white font-bold shadow-sm'
      : hasReminder
      ? 'bg-clinic-peach text-clinic-ink font-bold'
      : 'bg-clinic-bg/70 text-clinic-ink';

    if (isToday && !hasBooking) styleClass += ' ring-2 ring-clinic-teal font-bold';

    cellsHtml += `
      <button type="button" onclick="handleCalendarDateClick('${dateStr}')" class="calendar-day rounded-xl flex flex-col items-center justify-center ${styleClass}">
        <span>${day}</span>
        ${(hasBooking || hasReminder) ? '<span class="w-1 h-1 rounded-full bg-current mt-0.5"></span>' : ''}
      </button>
    `;
  }

  gridEl.innerHTML = cellsHtml;
}

function handleCalendarDateClick(dateStr) {
  const bookingsOnDate = registrations.filter(r => r.date === dateStr);
  const remindersOnDate = customReminders.filter(r => r.date === dateStr);

  if (bookingsOnDate.length > 0 || remindersOnDate.length > 0) {
    const infoList = [
      ...bookingsOnDate.map(b => `Periksa ${b.poli} (${b.queueCode})`),
      ...remindersOnDate.map(r => `Pengingat: ${r.title}`)
    ].join(' | ');
    showToast(`Agenda ${formatIndoDate(dateStr)}`, infoList);
  } else {
    document.getElementById('visitDate').value = dateStr;
    showToast('Tanggal Dipilih', `Tanggal kunjungan di formulir diatur ke ${formatIndoDate(dateStr)}.`);
  }
}

function renderRemindersList() {
  const listEl = document.getElementById('reminderList');
  if (!listEl) return;

  const combined = [
    ...registrations.map(r => ({ id: r.id, title: `Periksa ${r.poli} (${r.doctor})`, date: r.date, type: 'booking' })),
    ...customReminders.map(r => ({ id: r.id, title: r.title, date: r.date, type: 'custom' }))
  ].sort((a, b) => a.date.localeCompare(b.date));

  if (combined.length === 0) {
    listEl.innerHTML = `<li class="text-clinic-muted italic">Belum ada jadwal atau pengingat tersimpan.</li>`;
    return;
  }

  listEl.innerHTML = combined.map(item => `
    <li class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-clinic-cream">
      <div class="truncate">
        <span class="font-semibold text-clinic-ink block truncate">${item.title}</span>
        <span class="text-[11px] text-clinic-teal">${formatIndoDate(item.date)}</span>
      </div>
      ${item.type === 'custom'
        ? `<button type="button" onclick="deleteCustomReminder('${item.id}')" class="text-clinic-muted hover:text-red-500 px-1"><i class="fa-solid fa-xmark"></i></button>`
        : `<span class="text-[10px] px-2 py-0.5 rounded-full bg-clinic-mint/40 text-clinic-ink font-semibold shrink-0">Terdaftar</span>`}
    </li>
  `).join('');
}

function deleteCustomReminder(id) {
  customReminders = customReminders.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(customReminders));
  renderCalendar();
  renderRemindersList();
}

function initCalendarAndReminderModal() {
  document.getElementById('prevMonthBtn').addEventListener('click', () => {
    displayedDate.setMonth(displayedDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('nextMonthBtn').addEventListener('click', () => {
    displayedDate.setMonth(displayedDate.getMonth() + 1);
    renderCalendar();
  });

  const modal = document.getElementById('reminderModal');
  document.getElementById('openReminderModalBtn').addEventListener('click', () => {
    document.getElementById('reminderDate').value = new Date().toISOString().split('T')[0];
    modal.classList.remove('hidden');
  });
  document.getElementById('closeReminderModalBtn').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('cancelReminderBtn').addEventListener('click', () => modal.classList.add('hidden'));

  document.getElementById('customReminderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('reminderTitle').value.trim();
    const date = document.getElementById('reminderDate').value;
    customReminders.push({ id: Date.now().toString(), title, date });
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(customReminders));
    modal.classList.add('hidden');
    e.target.reset();
    renderCalendar();
    renderRemindersList();
    showToast('Pengingat Disimpan', `"${title}" pada ${formatIndoDate(date)} ditandai di kalender.`);
  });
}

/*slider profil dokter dan kritik saran*/
function initDokterCarousel() {
  const track = document.getElementById('dokterCarouselTrack');
  const cards = document.querySelectorAll('#dokterCarouselTrack .card-dokter');
  const prevBtn = document.getElementById('prevDokterBtn');
  const nextBtn = document.getElementById('nextDokterBtn');
  const dotsContainer = document.getElementById('dokterSlideDots');
  const counterEl = document.getElementById('dokterSlideCounter');
  const sliderBox = document.getElementById('slideDokter');

  if (!track || !sliderBox || cards.length === 0 || !prevBtn || !nextBtn) return;

  let currentPage = 0;

  function getCardsPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function getTotalPages() {
    return Math.max(1, Math.ceil(cards.length / getCardsPerView()));
  }

  function renderDots(totalPages) {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = Array.from({ length: totalPages }).map((_, i) => `
      <button
        type="button"
        aria-label="Slide Dokter ${i + 1}"
        data-dokter-slide="${i}"
        class="h-2.5 rounded-full transition-all ${i === currentPage ? 'w-6 bg-clinic-teal' : 'w-2.5 bg-clinic-peach'}"
      ></button>
    `).join('');

    dotsContainer.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => goToDokterPage(Number(btn.dataset.dokterSlide));
    });
  }

  function goToDokterPage(index) {
    const totalPages = getTotalPages();
    currentPage = ((index % totalPages) + totalPages) % totalPages;

    // Hitung lebar wadah + gap 24px (1.5rem) secara eksak dalam piksel
    const gapPx = 24;
    const containerWidth = sliderBox.getBoundingClientRect().width;
    const offsetPx = currentPage * (containerWidth + gapPx);

    track.style.transform = `translate3d(-${offsetPx}px, 0, 0)`;

    if (counterEl) counterEl.textContent = `Slide ${currentPage + 1} dari ${totalPages}`;
    renderDots(totalPages);
  }

  // onclick agar tidak tertimpa/ganda
  prevBtn.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    goToDokterPage(currentPage - 1);
  };

  nextBtn.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    goToDokterPage(currentPage + 1);
  };

  window.addEventListener('resize', () => {
    const totalPages = getTotalPages();
    if (currentPage >= totalPages) currentPage = totalPages - 1;
    goToDokterPage(currentPage);
  });

  goToDokterPage(0);
}

function quickBookDoctor(poliName, doctorName) {
  const poliSelect = document.getElementById('poliSelect');
  const doctorSelect = document.getElementById('doctorSelect');
  if (poliSelect && doctorSelect) {
    poliSelect.value = poliName;
    populateDoctorsByPoli(poliName);
    doctorSelect.value = doctorName;
  }
  document.getElementById('pendaftaran').scrollIntoView({ behavior: 'smooth' });
  showToast('Dokter Dipilih', `Formulir diatur ke ${doctorName} (${poliName}).`);
}

function openAnonymousFeedback(doctorId, doctorName) {
  const modal = document.getElementById('feedbackModal');
  if (!modal) return;
  document.getElementById('feedbackDoctorId').value = doctorId;
  document.getElementById('feedbackDoctorTarget').textContent = `Target: ${doctorName}`;
  document.getElementById('feedbackMessage').value = '';
  modal.classList.remove('hidden');
}

function initFeedbackModal() {
  const modal = document.getElementById('feedbackModal');
  const form = document.getElementById('anonymousFeedbackForm');
  const closeBtn = document.getElementById('closeFeedbackModalBtn');
  const cancelBtn = document.getElementById('cancelFeedbackBtn');
  if (!modal || !form) return;

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const doctorId = document.getElementById('feedbackDoctorId').value;
    const doctorTarget = document.getElementById('feedbackDoctorTarget').textContent.replace('Target: ', '');
    const rating = document.querySelector('input[name="feedbackRating"]:checked')?.value || 'Sangat Puas';
    const message = document.getElementById('feedbackMessage').value.trim();

    feedbacks.unshift({
      id: Date.now().toString(),
      doctorId,
      doctorName: doctorTarget,
      rating,
      message,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(feedbacks));

    modal.classList.add('hidden');
    form.reset();
    showToast('Masukan Terkirim (Anonim)', `Terima kasih, kritik & saran untuk ${doctorTarget} telah tersimpan.`);
  });
}

/*riwayat pendaftaran pasien*/
function openSavedTicket(ticketId) {
  const found = registrations.find(r => r.id === ticketId);
  if (!found) return;
  sessionStorage.setItem(STORAGE_KEYS.LATEST_TICKET, JSON.stringify(found));
  window.location.href = 'tiket.html';
}

function cancelSavedTicket(ticketId) {
  const target = registrations.find(r => r.id === ticketId);
  if (!target) return;

  const isConfirmed = confirm(`Batalkan pendaftaran ${target.bookingCode} (${target.name} - ${target.queueCode})?`);
  if (!isConfirmed) return;

  registrations = registrations.filter(r => r.id !== ticketId);
  localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));

  const rawSession = sessionStorage.getItem(STORAGE_KEYS.LATEST_TICKET);
  if (rawSession) {
    const activeTicket = JSON.parse(rawSession);
    if (activeTicket.id === ticketId) {
      if (registrations.length > 0) {
        sessionStorage.setItem(STORAGE_KEYS.LATEST_TICKET, JSON.stringify(registrations[0]));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.LATEST_TICKET);
      }
    }
  }

  renderRegistrationHistory();
  renderCalendar();
  renderRemindersList();
  showToast('Pendaftaran Dibatalkan', `Tiket ${target.bookingCode} (${target.queueCode}) telah dihapus.`, 'warning');
}

function renderRegistrationHistory() {
  const navBadge = document.getElementById('navHistoryBadge');

  // update angka badge di Navbar terlebih dahulu (meskipun section riwayat sudah dihapus)
  if (navBadge) {
    if (registrations.length > 0) {
      navBadge.textContent = registrations.length;
      navBadge.classList.remove('hidden');
    } else {
      navBadge.classList.add('hidden');
    }
  }

  //jika container riwayat tidak ada di halaman ini (index.html), hentikan dengan aman
  const container = document.getElementById('registrationHistoryContainer');
  if (!container) return;

  if (registrations.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 bg-clinic-bg rounded-2xl border border-dashed border-clinic-peach">
        <i class="fa-regular fa-folder-open text-3xl text-clinic-teal mb-2"></i>
        <p class="font-heading font-semibold text-sm text-clinic-ink">Belum Ada Riwayat Pendaftaran</p>
        <p class="text-xs text-clinic-muted mt-1">Pendaftaran online yang Anda buat akan muncul di sini beserta tiket bukti pendaftaran.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      ${registrations.map(item => `
        <div class="p-4 rounded-2xl bg-clinic-bg border border-clinic-peach/60 flex flex-col justify-between gap-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-[11px] font-mono font-bold text-clinic-teal">${item.bookingCode}</span>
              <h4 class="font-heading font-bold text-base text-clinic-ink">${item.name}</h4>
              <p class="text-xs text-clinic-muted">Pasien ${item.status} • ${item.payment}</p>
            </div>
            <div class="text-right flex flex-col items-end">
              <span class="font-heading font-extrabold text-xl text-clinic-teal block">${item.queueCode}</span>
              <div class="mt-1.5 flex items-center gap-1.5">
                <button type="button" onclick="openSavedTicket('${item.id}')" class="px-2.5 py-1 rounded-lg bg-clinic-teal hover:bg-clinic-tealDark text-white text-[11px] font-semibold transition">
                  <i class="fa-solid fa-receipt mr-1"></i> Lihat Tiket
                </button>
                <button type="button" onclick="cancelSavedTicket('${item.id}')" class="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[11px] font-semibold transition">
                  <i class="fa-solid fa-xmark mr-0.5"></i> Batalkan
                </button>
              </div>
            </div>
          </div>
          <div class="pt-2.5 border-t border-clinic-cream flex flex-wrap items-center justify-between gap-2 text-xs text-clinic-ink">
            <span><i class="fa-solid fa-stethoscope text-clinic-teal mr-1"></i> ${item.poli} (${item.doctor})</span>
            <span><i class="fa-regular fa-calendar text-clinic-teal mr-1"></i> ${formatIndoDate(item.date)}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function initHistoryClearButton() {
  const clearBtn = document.getElementById('clearHistoryBtn');
  if (!clearBtn) return;

  clearBtn.addEventListener('click', () => {
    if (registrations.length === 0) return;
    registrations = [];
    localStorage.removeItem(STORAGE_KEYS.REGISTRATIONS);
    sessionStorage.removeItem(STORAGE_KEYS.LATEST_TICKET);
    renderRegistrationHistory();
    renderCalendar();
    renderRemindersList();
    showToast('Riwayat Dibersihkan', 'Seluruh data riwayat pendaftaran lokal telah dihapus.');
  });
}

/*inisialisasi seluruh modul saat halaman dimuat*/
window.addEventListener('DOMContentLoaded', () => {
  updateLiveClock();
  setInterval(updateLiveClock, 30000);

  initNavigationAndSearch();
  initInfoSlider();
  initRegistrationForm();
  initCalendarAndReminderModal();
  initDokterCarousel();
  initFeedbackModal();
  initHistoryClearButton();

  renderCalendar();
  renderRemindersList();
  renderRegistrationHistory();
});