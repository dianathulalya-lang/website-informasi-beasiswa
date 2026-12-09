
$(document).ready(function () {

    // ===============================
    // 1. PENYIMPANAN DATA
    // ===============================

    let applicants = [];

    try {
        applicants = JSON.parse(
            localStorage.getItem("dataPendaftar") || "[]"
        );

        if (!Array.isArray(applicants)) {
            applicants = [];
        }
    } catch (error) {
        applicants = [];
    }

    let scholarships = [];

    // ===============================
    // 2. NOTIFIKASI
    // ===============================

    function showToast(message, success = true) {
        $("#toast")
            .stop(true, true)
            .text(message)
            .css("background", success ? "#687044" : "#722F42")
            .addClass("show");

        setTimeout(function () {
            $("#toast").removeClass("show");
        }, 3000);
    }

    // ===============================
    // 3. PENGAMAN TEKS
    // ===============================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // ===============================
    // 4. MEMUAT DATA BEASISWA AJAX
    // ===============================

    $.ajax({
        url: "data/beasiswa.json",
        type: "GET",
        dataType: "json",

        success: function (data) {
            scholarships = data;

            $("#totalScholarships").text(data.length);

            renderScholarships(data);
        },

        error: function (xhr, status, error) {
            console.error("Gagal memuat JSON:", error);

            $("#scholarshipList").html(
                "<p class='loading'>Data beasiswa belum dapat dimuat. Periksa file JSON.</p>"
            );
        }
    });

    // ===============================
    // 5. MENAMPILKAN KARTU BEASISWA
    // ===============================

    function renderScholarships(data) {
        const container = $("#scholarshipList");

        container.empty();

        if (!data || data.length === 0) {
            container.html(
                "<p class='loading'>Beasiswa tidak ditemukan.</p>"
            );
            return;
        }

        data.forEach(function (item) {
            const card = `
                <article class="scholarship-card">

                    <div class="card-top">
                        <div class="card-icon">
                            <i class="fa-solid ${escapeHTML(item.ikon)}"></i>
                        </div>

                        <span class="category-tag">
                            ${escapeHTML(item.kategori)}
                        </span>
                    </div>

                    <div class="card-body">

                        <h3>${escapeHTML(item.nama)}</h3>

                        <p>${escapeHTML(item.deskripsi)}</p>

                        <div class="card-meta">
                            <i class="fa-regular fa-calendar"></i>
                            ${escapeHTML(item.jadwal)}
                        </div>

                        <div class="card-actions">

                            <button class="detail-btn" data-id="${Number(item.id)}">
                                Lihat Detail
                            </button>

                            <button class="apply-btn" data-id="${Number(item.id)}">
                                Pilih Beasiswa
                            </button>

                        </div>
                    </div>
                </article>
            `;

            container.append(card);
        });
    }

    // ===============================
    // 6. PENCARIAN BEASISWA
    // ===============================

    function filterScholarships() {
        const keyword = $("#searchInput").val().toLowerCase().trim();
        const category = $("#categoryFilter").val();

        const filtered = scholarships.filter(function (item) {
            const matchName = item.nama.toLowerCase().includes(keyword);

            const matchCategory =
                category === "Semua" || item.kategori === category;

            return matchName && matchCategory;
        });

        renderScholarships(filtered);
    }

    $("#searchInput").on("input", filterScholarships);
    $("#categoryFilter").on("change", filterScholarships);

    // ===============================
    // 7. DETAIL BEASISWA
    // ===============================

    $("#scholarshipList").on("click", ".detail-btn", function () {
        const id = Number($(this).data("id"));

        const item = scholarships.find(function (data) {
            return Number(data.id) === id;
        });

        if (!item) return;

        const requirements = (item.persyaratan || [])
            .map(text => `<li>${escapeHTML(text)}</li>`)
            .join("");

        const documents = (item.dokumen || [])
            .map(text => `<li>${escapeHTML(text)}</li>`)
            .join("");

        const website = item.website
            ? `<a class="official-link" href="${escapeHTML(item.website)}" target="_blank" rel="noopener noreferrer">Kunjungi situs penyedia</a>`
            : "<p>Situs resmi belum tersedia.</p>";

        $("#modalBody").html(`
            <span class="category-tag">${escapeHTML(item.kategori)}</span>

            <h2>${escapeHTML(item.nama)}</h2>

            <p>${escapeHTML(item.deskripsi)}</p>

            <h4>Penyedia Beasiswa</h4>
            <p>${escapeHTML(item.penyedia)}</p>

            <h4>Persyaratan</h4>
            <ul>${requirements}</ul>

            <h4>Dokumen yang Dibutuhkan</h4>
            <ul>${documents}</ul>

            <h4>Jadwal Pendaftaran</h4>
            <p>${escapeHTML(item.jadwal)}</p>

            <h4>Informasi Resmi</h4>
            ${website}
        `);

        $("#detailModal").css("display", "flex").hide().fadeIn(200);
    });

    // ===============================
    // 8. PILIH BEASISWA
    // ===============================

    $("#scholarshipList").on("click", ".apply-btn", function () {
        const id = Number($(this).data("id"));

        const item = scholarships.find(function (data) {
            return Number(data.id) === id;
        });

        if (!item) return;

        $("#pilihanBeasiswa").val(item.nama);

        $("html, body").animate({
            scrollTop: $("#pendaftaran").offset().top - 70
        }, 500);

        showToast("Beasiswa berhasil dipilih.");
    });

    // ===============================
    // 9. TUTUP MODAL
    // ===============================

    $("#closeModal").on("click", function () {
        $("#detailModal").fadeOut(200);
    });

    $("#detailModal").on("click", function (event) {
        if (event.target === this) {
            $(this).fadeOut(200);
        }
    });

    // ===============================
    // 10. SIMPAN DATA PENDAFTAR
    // ===============================

    function saveApplicants() {
        try {
            localStorage.setItem(
                "dataPendaftar",
                JSON.stringify(applicants)
            );

            return true;
        } catch (error) {
            console.error("Gagal menyimpan data:", error);
            showToast("Penyimpanan browser gagal.", false);
            return false;
        }
    }

    // ===============================
    // 11. TAMPILKAN DATA KE TABEL
    // ===============================

    function renderApplicants() {
        const table = $("#applicantTable");

        table.empty();

        if (applicants.length === 0) {
            table.html(`
                <tr>
                    <td colspan="5" class="empty">
                        Belum ada data pendaftar.
                    </td>
                </tr>
            `);

            return;
        }

        applicants.forEach(function (person, index) {
            table.append(`
                <tr>
                    <td>${index + 1}</td>

                    <td>${escapeHTML(person.nama)}</td>

                    <td>${escapeHTML(person.nim)}</td>

                    <td>${escapeHTML(person.beasiswa)}</td>

                    <td>
                        <button
                            class="delete-btn"
                            data-index="${index}"
                        >
                            <i class="fa-solid fa-trash"></i>
                            Hapus
                        </button>
                    </td>
                </tr>
            `);
        });
    }

    // ===============================
    // 12. PROSES FORM PENDAFTARAN
    // ===============================

    $("#registrationForm").on("submit", function (event) {
        event.preventDefault();

        const nama = $("#nama").val().trim();
        const nim = $("#nim").val().trim();
        const email = $("#email").val().trim();
        const telepon = $("#telepon").val().trim();
        const universitas = $("#universitas").val().trim();
        const semester = $("#semester").val();
        const beasiswa = $("#pilihanBeasiswa").val();
        const alasan = $("#alasan").val().trim();

        // VALIDASI
        if (nama.length < 3) {
            showToast("Nama minimal 3 karakter.", false);
            return;
        }

        if (!/^[0-9]{5,20}$/.test(nim)) {
            showToast("NIM harus terdiri dari 5-20 angka.", false);
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast("Email tidak valid.", false);
            return;
        }

        if (!/^08[0-9]{8,11}$/.test(telepon)) {
            showToast("Nomor WhatsApp harus diawali 08.", false);
            return;
        }

        if (!universitas || !semester || !beasiswa) {
            showToast("Lengkapi semua pilihan formulir.", false);
            return;
        }

        if (alasan.length < 10) {
            showToast("Alasan minimal 10 karakter.", false);
            return;
        }

        // CEK NIM GANDA
        const duplicate = applicants.some(function (person) {
            return person.nim === nim;
        });

        if (duplicate) {
            showToast("NIM ini sudah terdaftar.", false);
            return;
        }

        // MEMBUAT DATA BARU
        const newApplicant = {
            nama: nama,
            nim: nim,
            email: email,
            telepon: telepon,
            universitas: universitas,
            semester: semester,
            beasiswa: beasiswa,
            alasan: alasan
        };

        // TAMBAHKAN DATA
        applicants.push(newApplicant);

        // SIMPAN DATA
        if (!saveApplicants()) {
            applicants.pop();
            return;
        }

        // TAMPILKAN DATA
        renderApplicants();

        // RESET FORM
        $("#registrationForm")[0].reset();

        showToast("Pendaftaran berhasil disimpan!");

        // ARAHKAN KE TABEL
        $("html, body").animate({
            scrollTop: $(".applicants-section").offset().top - 70
        }, 600);
    });

    // ===============================
    // 13. HAPUS DATA PENDAFTAR
    // ===============================

    $("#applicantTable").on("click", ".delete-btn", function () {
        const index = Number($(this).attr("data-index"));

        if (!Number.isInteger(index) || index < 0 || index >= applicants.length) {
            return;
        }

        if (confirm("Yakin ingin menghapus data pendaftar ini?")) {
            const deleted = applicants.splice(index, 1);

            if (!saveApplicants()) {
                applicants.splice(index, 0, deleted[0]);
                return;
            }

            renderApplicants();

            showToast("Data berhasil dihapus.");
        }
    });

    // ===============================
    // 14. MENU RESPONSIF
    // ===============================

    $("#menuToggle").on("click", function () {
        $("#navMenu").toggleClass("active");
    });

    $("#navMenu a").on("click", function () {
        $("#navMenu").removeClass("active");
    });

    // ===============================
    // 15. EFEK JQUERY
    // ===============================

    $(".hero-content").hide().fadeIn(900);
    $(".hero-image").hide().fadeIn(1200);

    // TAMPILKAN DATA LAMA
    renderApplicants();

});
