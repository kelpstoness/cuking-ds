(function () {
  "use strict";

  let allReviews = Array.isArray(window.reviewData) ? window.reviewData : [];
  let labeledReviews = [];
  let positiveCount = 0;
  let negativeCount = 0;
  let sentimentCount = 0;
  let unscoredCount = 0;
  const pageSize = 6;
  const galleryPageSize = 12;
  let currentPage = 1;
  let galleryPage = 1;

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const yearOf = (review) => review.date ? review.date.slice(0, 4) : "";

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function updateCounts() {
    labeledReviews = allReviews.filter((review) =>
      review.text && review.text.trim() && (review.sentiment === "positif" || review.sentiment === "negatif")
    );
    positiveCount = labeledReviews.filter((review) => review.sentiment === "positif").length;
    negativeCount = labeledReviews.filter((review) => review.sentiment === "negatif").length;
    sentimentCount = positiveCount + negativeCount;
    unscoredCount = allReviews.filter((review) => !review.text || !review.text.trim()).length;
  }

  function renderMetrics() {
    const ratings = allReviews.map((review) => Number(review.rating)).filter((rating) => Number.isFinite(rating) && rating > 0);
    const average = ratings.reduce((sum, rating) => sum + rating, 0) / (ratings.length || 1);
    const positiveShare = sentimentCount ? Math.round((positiveCount / sentimentCount) * 100) : 0;
    setText("metric-total", allReviews.length.toLocaleString("id-ID"));
    setText("metric-rating", average.toFixed(2));
    setText("metric-positive", `${positiveShare}%`);
    setText("metric-positive-caption", `${positiveCount} dari ${sentimentCount} ulasan berteks`);
    setText("metric-analyzed", labeledReviews.length.toLocaleString("id-ID"));
    setText("metric-analyzed-caption", `${unscoredCount} ulasan tanpa teks dikecualikan`);
    setText("count-positive", positiveCount.toLocaleString("id-ID"));
    setText("count-negative", negativeCount.toLocaleString("id-ID"));
    setText("count-unscored", unscoredCount.toLocaleString("id-ID"));
    setText("donut-percent", `${positiveShare}%`);
    setText("positive-highlight", positiveCount.toLocaleString("id-ID"));
    setText("negative-highlight", negativeCount.toLocaleString("id-ID"));

    const circumference = 2 * Math.PI * 68;
    const positiveCircle = document.getElementById("donut-positive");
    const negativeCircle = document.getElementById("donut-negative");
    const positiveLength = sentimentCount ? (positiveCount / sentimentCount) * circumference : 0;
    const negativeLength = sentimentCount ? (negativeCount / sentimentCount) * circumference : 0;
    positiveCircle.setAttribute("stroke-dasharray", `${positiveLength} ${circumference - positiveLength}`);
    positiveCircle.setAttribute("stroke-dashoffset", "0");
    negativeCircle.setAttribute("stroke-dasharray", `${negativeLength} ${circumference - negativeLength}`);
    negativeCircle.setAttribute("stroke-dashoffset", `${-positiveLength - 3}`);
  }

  function renderRatingBars() {
    const container = document.getElementById("rating-bars");
    const counts = [1, 2, 3, 4, 5].map((rating) => allReviews.filter((review) => Number(review.rating) === rating).length);
    const max = Math.max(...counts, 1);
    container.replaceChildren();

    counts.forEach((count, index) => {
      const rating = index + 1;
      const row = document.createElement("div");
      row.className = "rating-row";
      const label = document.createElement("span");
      label.className = "rating-stars";
      label.textContent = `${rating}★`;
      const track = document.createElement("div");
      track.className = "rating-track";
      const fill = document.createElement("div");
      fill.className = "rating-fill";
      fill.style.width = `${(count / max) * 100}%`;
      track.append(fill);
      const total = document.createElement("span");
      total.className = "rating-count";
      total.textContent = count.toLocaleString("id-ID");
      row.append(label, track, total);
      container.append(row);
    });
  }

  function renderTrend() {
    const select = document.getElementById("trend-year");
    const years = [...new Set(labeledReviews.map(yearOf).filter(Boolean))].sort();
    const selectedYear = select.value || years[years.length - 1];
    select.replaceChildren();
    years.forEach((year) => {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.append(option);
    });
    select.value = years.includes(selectedYear) ? selectedYear : years[years.length - 1];

    const counts = Array.from({ length: 12 }, () => ({ positive: 0, negative: 0 }));
    labeledReviews.filter((review) => yearOf(review) === select.value).forEach((review) => {
      const month = Number(review.date.slice(5, 7)) - 1;
      const sentimentKey = review.sentiment === "positif" ? "positive" : "negative";
      if (month >= 0 && month < 12) counts[month][sentimentKey]++;
    });
    const max = Math.max(1, ...counts.map((month) => month.positive + month.negative));
    const svg = document.getElementById("trend-chart");
    const chartWidth = 620;
    const chartHeight = 220;
    const plotTop = 13;
    const plotBottom = 183;
    const plotHeight = plotBottom - plotTop;
    const groupWidth = chartWidth / 12;
    const barWidth = 11;
    const gap = 3;
    const markup = [];

    for (let line = 0; line <= 3; line++) {
      const y = plotTop + (plotHeight / 3) * line;
      markup.push(`<line class="chart-grid" x1="25" y1="${y}" x2="${chartWidth - 5}" y2="${y}"></line>`);
      markup.push(`<text class="chart-label" x="19" y="${y + 3}" text-anchor="end">${Math.round(max * (1 - line / 3))}</text>`);
    }

    counts.forEach((month, index) => {
      const x = 33 + index * groupWidth + (groupWidth - (barWidth * 2 + gap)) / 2;
      const positiveHeight = (month.positive / max) * plotHeight;
      const negativeHeight = (month.negative / max) * plotHeight;
      const positiveY = plotBottom - positiveHeight;
      const negativeY = plotBottom - negativeHeight;
      markup.push(`<rect class="bar-positive" x="${x}" y="${positiveY}" width="${barWidth}" height="${positiveHeight}" rx="3"><title>${monthNames[index]}: ${month.positive} positif</title></rect>`);
      markup.push(`<rect class="bar-negative" x="${x + barWidth + gap}" y="${negativeY}" width="${barWidth}" height="${negativeHeight}" rx="3"><title>${monthNames[index]}: ${month.negative} negatif</title></rect>`);
      markup.push(`<text class="chart-label" x="${x + barWidth + gap / 2}" y="205" text-anchor="middle">${monthNames[index]}</text>`);
    });
    svg.innerHTML = markup.join("");
  }

  function populateYearFilter() {
    const select = document.getElementById("review-year-filter");
    const selectedYear = select.value || "all";
    select.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Semua tahun";
    select.append(allOption);
    const years = [...new Set(allReviews.map(yearOf).filter(Boolean))].sort().reverse();
    years.forEach((year) => {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.append(option);
    });
    select.value = years.includes(selectedYear) ? selectedYear : "all";
  }

  function normalizeText(text) {
    return String(text || "").replace(/<br\s*\/?>/gi, "\n").replace(/&nbsp;/gi, " ");
  }

  function reviewMatches(review, query, sentiment, year) {
    const hasText = Boolean(review.text && review.text.trim());
    const sentimentMatches = sentiment === "all"
      || (sentiment === "unscored" && !hasText)
      || review.sentiment === sentiment;
    const yearMatches = year === "all" || yearOf(review) === year;
    const searchText = `${review.author || ""} ${review.text || ""}`.toLocaleLowerCase("id-ID");
    return sentimentMatches && yearMatches && searchText.includes(query);
  }

  function createReviewCard(review) {
    const card = document.createElement("article");
    card.className = "review-card";
    const head = document.createElement("div");
    head.className = "review-head";
    const authorWrap = document.createElement("div");
    authorWrap.className = "review-author";
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = (review.author || "?").trim().charAt(0).toLocaleUpperCase("id-ID") || "?";
    const authorInfo = document.createElement("div");
    const author = document.createElement("strong");
    author.textContent = review.author || "Pelanggan Google";
    const metadata = document.createElement("div");
    metadata.className = "review-meta";
    const formattedDate = review.date
      ? new Date(`${review.date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
      : "Tanggal tidak tersedia";
    const stars = "★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)));
    metadata.innerHTML = `<span class="rating-star">${stars}</span> <span>· ${formattedDate}</span>`;
    authorInfo.append(author, metadata);
    authorWrap.append(avatar, authorInfo);

    const hasText = Boolean(review.text && review.text.trim());
    const badge = document.createElement("span");
    badge.className = `sentiment-badge ${review.sentiment === "positif" ? "badge-positive" : review.sentiment === "negatif" ? "badge-negative" : "badge-unscored"}`;
    badge.textContent = review.sentiment || (hasText ? "belum diklasifikasi" : "tanpa teks");
    head.append(authorWrap, badge);
    card.append(head);

    if (hasText) {
      const text = document.createElement("p");
      text.className = "review-text";
      text.textContent = normalizeText(review.text);
      card.append(text);
    } else {
      const text = document.createElement("p");
      text.className = "review-text";
      text.textContent = "Pelanggan tidak menuliskan komentar pada ulasan ini.";
      card.append(text);
    }

    if (review.sentiment && review.confidence) {
      const confidence = Number(review.confidence);
      if (Number.isFinite(confidence)) {
        const note = document.createElement("p");
        note.className = "review-confidence";
        note.textContent = `Keyakinan model ${Math.round(confidence * 100)}%`;
        card.append(note);
      }
    }
    return card;
  }

  function createGalleryCard(review, url, photoNumber) {
    const card = document.createElement("article");
    card.className = "gallery-card";
    const link = document.createElement("a");
    link.className = "gallery-photo-link";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Buka foto ${photoNumber} dari ulasan ${review.author || "pelanggan Google"}`);
    const image = document.createElement("img");
    image.className = "gallery-photo";
    image.src = url;
    image.alt = `Foto pelanggan dari ulasan Google Maps oleh ${review.author || "pelanggan"}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => card.remove(), { once: true });
    link.append(image);

    const copy = document.createElement("div");
    copy.className = "gallery-card-copy";
    const authorLine = document.createElement("div");
    authorLine.className = "gallery-card-author";
    const author = document.createElement("strong");
    author.textContent = review.author || "Pelanggan Google";
    const formattedDate = review.date
      ? new Date(`${review.date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
      : "Tanggal tidak tersedia";
    const date = document.createElement("span");
    date.textContent = formattedDate;
    authorLine.append(author, date);
    const rating = document.createElement("div");
    rating.className = "gallery-card-rating";
    rating.setAttribute("aria-label", `Rating ${Number(review.rating) || 0} dari 5`);
    rating.textContent = "★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)));
    copy.append(authorLine, rating);

    card.append(link, copy);
    return card;
  }

  function renderGallery() {
    const groups = allReviews
      .filter((review) => Array.isArray(review.photos) && review.photos.length)
      .map((review) => ({ review, photos: review.photos }));
    const maxPhotosPerReview = Math.max(0, ...groups.map((group) => group.photos.length));
    const items = [];
    for (let photoIndex = 0; photoIndex < maxPhotosPerReview; photoIndex++) {
      groups.forEach(({ review, photos }) => {
        if (photos[photoIndex]) items.push({ review, url: photos[photoIndex] });
      });
    }
    const pageCount = Math.max(1, Math.ceil(items.length / galleryPageSize));
    galleryPage = Math.min(galleryPage, pageCount);
    const start = (galleryPage - 1) * galleryPageSize;
    const pageItems = items.slice(start, start + galleryPageSize);
    const grid = document.getElementById("gallery-grid");
    grid.replaceChildren();
    if (pageItems.length) {
      pageItems.forEach(({ review, url }, index) => {
        grid.append(createGalleryCard(review, url, start + index + 1));
      });
    } else {
      const empty = document.createElement("div");
      empty.className = "gallery-empty";
      empty.textContent = "Belum ada foto pelanggan di dataset ulasan ini.";
      grid.append(empty);
    }

    setText("gallery-total", items.length.toLocaleString("id-ID"));
    setText("gallery-page-caption", items.length
      ? `Halaman ${galleryPage} dari ${pageCount}`
      : "Tidak ada foto");
    document.getElementById("gallery-prev").disabled = galleryPage <= 1;
    document.getElementById("gallery-next").disabled = galleryPage >= pageCount;
  }

  function renderReviews() {
    const query = document.getElementById("review-search").value.trim().toLocaleLowerCase("id-ID");
    const sentiment = document.getElementById("sentiment-filter").value;
    const year = document.getElementById("review-year-filter").value;
    const filtered = allReviews.filter((review) => reviewMatches(review, query, sentiment, year));
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const pageReviews = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const list = document.getElementById("review-list");
    list.replaceChildren();

    if (!pageReviews.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Belum ada ulasan yang cocok. Coba ubah kata pencarian atau filter.";
      list.append(empty);
    } else {
      pageReviews.forEach((review) => list.append(createReviewCard(review)));
    }
    setText("review-result-count", filtered.length.toLocaleString("id-ID"));
    setText("page-caption", filtered.length ? `Halaman ${currentPage} dari ${pageCount}` : "Tidak ada hasil");
    document.getElementById("page-prev").disabled = currentPage <= 1;
    document.getElementById("page-next").disabled = currentPage >= pageCount;
  }

  updateCounts();
  renderMetrics();
  renderRatingBars();
  populateYearFilter();
  renderTrend();
  renderGallery();
  renderReviews();

  document.getElementById("trend-year").addEventListener("change", renderTrend);
  document.getElementById("review-search").addEventListener("input", () => { currentPage = 1; renderReviews(); });
  document.getElementById("sentiment-filter").addEventListener("change", () => { currentPage = 1; renderReviews(); });
  document.getElementById("review-year-filter").addEventListener("change", () => { currentPage = 1; renderReviews(); });
  document.getElementById("page-prev").addEventListener("click", () => { currentPage--; renderReviews(); });
  document.getElementById("page-next").addEventListener("click", () => { currentPage++; renderReviews(); });
  document.getElementById("gallery-prev").addEventListener("click", () => { galleryPage--; renderGallery(); });
  document.getElementById("gallery-next").addEventListener("click", () => { galleryPage++; renderGallery(); });

  const navLinks = [...document.querySelectorAll(".nav-link")];
  const navSections = navLinks
    .map((link) => document.querySelector(link.hash))
    .filter(Boolean);

  function setActiveNav(currentHash) {
    const activeHash = navLinks.some((link) => link.hash === currentHash)
      ? currentHash
      : "#overview";
    navLinks.forEach((link) => {
      const active = link.hash === activeHash;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateActiveNavFromHash() {
    setActiveNav(window.location.hash || "#overview");
  }

  function updateActiveNavFromScroll() {
    const headerBottom = document.querySelector(".topbar").getBoundingClientRect().bottom;
    const activationLine = Math.max(headerBottom + 24, window.innerHeight * 0.4);
    let activeSection = navSections[0];
    navSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= activationLine) activeSection = section;
    });
    if (activeSection) setActiveNav(`#${activeSection.id}`);
  }

  window.addEventListener("hashchange", updateActiveNavFromHash);
  window.addEventListener("scroll", updateActiveNavFromScroll, { passive: true });
  window.addEventListener("resize", updateActiveNavFromScroll);
  updateActiveNavFromHash();
  updateActiveNavFromScroll();
})();
