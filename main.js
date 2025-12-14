const API_URL = "http://localhost:3001"; 

let deviceSession = null;
let allLocations = []; // Tüm lokasyonları sakla

// -------------------- BROWSER BİLGİSİ ÇIKAR --------------------
function getBrowserInfo() {
    const ua = navigator.userAgent;
    let browserName = "Unknown";
    let browserVersion = "0";

    if (ua.indexOf("Chrome") > -1 && ua.indexOf("Edg") === -1) {
        browserName = "Chrome";
        browserVersion = ua.match(/Chrome\/([0-9]+)/)?.[1] || "0";
    } else if (ua.indexOf("Safari") > -1 && ua.indexOf("Chrome") === -1) {
        browserName = "Safari";
        browserVersion = ua.match(/Version\/([0-9]+)/)?.[1] || "0";
    } else if (ua.indexOf("Firefox") > -1) {
        browserName = "Firefox";
        browserVersion = ua.match(/Firefox\/([0-9]+)/)?.[1] || "0";
    } else if (ua.indexOf("Edg") > -1) {
        browserName = "Edge";
        browserVersion = ua.match(/Edg\/([0-9]+)/)?.[1] || "0";
    } else if (ua.indexOf("Trident") > -1) {
        browserName = "Internet Explorer";
        browserVersion = ua.match(/rv:([0-9]+)/)?.[1] || "0";
    }

    return {
        name: browserName,
        version: browserVersion
    };
}

// -------------------- GET SESSION --------------------
function createSession() {
    const browser = getBrowserInfo();
    return $.ajax({
        url: API_URL + "/api/getsession",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            type: 7,
            connection: {
                "ip-address": "127.0.0.1",
                "port": 80
            },
            application: {
                version: "1.0.0.0",
                "equipment-id": "distribusion"
            },
            browser: {
                "name": browser.name,
                "version": browser.version,
                "user-agent": navigator.userAgent,
                "accept-language": navigator.language
            }
        })
    }).then(res => {
        deviceSession = res.data;

        // cihaz bilgisi localStorage'a yaz
        localStorage.setItem("deviceSession", JSON.stringify(deviceSession));
    });
}

// -------------------- GET LOCATIONS --------------------
function getLocations(query = "") {
    return $.ajax({
        url: API_URL + "/api/location/getbuslocations",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            "data": query,
            "device-session": {
                "session-id": deviceSession["session-id"],
                "device-id": deviceSession["device-id"]
            },
            "date": new Date().toISOString().slice(0, 19),
            "language": "tr-TR"
        })
    }).then(res => {
        // API response yapısı: { status: "Success", data: [...], ... }
        return res.data || [];
    });
}

// -------------------- INPUTLARI LOKASYONLA DOLDUR --------------------
function loadLocations() {
    getLocations().then(locations => {
        allLocations = locations; // Tüm lokasyonları sakla
        setupLocationSearch();
        loadLastSelections();
    });
}

// -------------------- ARAMA İŞLEVSELLİĞİ KURU --------------------
function setupLocationSearch() {
    const originInput = $("#origin-input");
    const destinationInput = $("#destination-input");
    const originList = $("#origin-list");
    const destinationList = $("#destination-list");

    // Türkçe karakterleri normalize et
    function normalizeString(str) {
        return str
        .replace(/İ/g, 'i')    // Büyük İ'yi önce küçült
        .toLowerCase()          // Sonra diğer büyük harfleri küçült
        .replace(/ç/g, 'c')
        .replace(/ğ/g, 'g')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ş/g, 's')
        .replace(/ü/g, 'u');
    }

    // Tüm lokasyonları göster fonksiyonu
    function showAllLocations(list) {
        list.empty();
        allLocations.slice(0, 15).forEach(loc => {
            const li = `<li data-id="${loc.id}" data-name="${loc.name}"><strong>${loc.name}</strong><span class="city"> - ${loc["city-name"]}</span></li>`;
            list.append(li);
        });
        list.show();
    }

    // Arama fonksiyonu
    function filterLocations(query, list) {
        list.empty();

        if (query.length === 0) {
            showAllLocations(list);
            return;
        }

        const normalizedQuery = normalizeString(query);

        const filtered = allLocations.filter(loc => {
            const normalizedName = normalizeString(loc.name);
            const normalizedCity = normalizeString(loc["city-name"]);
            return normalizedName.includes(normalizedQuery) || normalizedCity.includes(normalizedQuery);
        });

        if (filtered.length === 0) {
            list.append('<li class="no-result">Sonuç bulunamadı</li>');
            list.show();
            return;
        }

        filtered.slice(0, 15).forEach(loc => {
            const li = `<li data-id="${loc.id}" data-name="${loc.name}"><strong>${loc.name}</strong><span class="city"> - ${loc["city-name"]}</span></li>`;
            list.append(li);
        });
        list.show();
    }

    // Kalkış noktası - tıkla
    originInput.on("focus", function () {
        showAllLocations(originList);
    });

    // Kalkış noktası - yazarken arama
    originInput.on("input", function () {
        const query = $(this).val();
        filterLocations(query, originList);
    });

    // Varış noktası - tıkla
    destinationInput.on("focus", function () {
        showAllLocations(destinationList);
    });

    // Varış noktası - yazarken arama
    destinationInput.on("input", function () {
        const query = $(this).val();
        filterLocations(query, destinationList);
    });

    // Liste öğesi seçme
    $(document).on("click", "#origin-list li:not(.no-result)", function () {
        const id = $(this).data("id");
        const name = $(this).data("name");
        originInput.val(name);
        originInput.data("id", id);
        originList.hide();
    });

    $(document).on("click", "#destination-list li:not(.no-result)", function () {
        const id = $(this).data("id");
        const name = $(this).data("name");
        destinationInput.val(name);
        destinationInput.data("id", id);
        destinationList.hide();
    });

    // Input dışına tıklanırsa listeyi kapat
    $(document).on("click", function (e) {
        if (!$(e.target).closest(".field-group").length) {
            originList.hide();
            destinationList.hide();
        }
    });
}

// -------------------- SEARCH BUTTON --------------------
$("#search-btn").click(function () {
    const originId = $("#origin-input").data("id");
    const destinationId = $("#destination-input").data("id");
    const date = $("#date-input").val();

    if (!originId || !destinationId) {
        alert("Lütfen kalkış ve varış noktalarını seçin!");
        return;
    }

    if (originId === destinationId) {
        alert("Kalkış ve varış aynı olamaz!");
        return;
    }

    if (!date) {
        alert("Lütfen geçerli bir tarih seçin.");
        return;
    }

    // Seçilen tarihin bugünden öncesi olup olmadığını kontrol et
    // const selectedDate = new Date(date);
    // const today = new Date();
    // today.setHours(0, 0, 0, 0);
    // selectedDate.setHours(0, 0, 0, 0);

    // if (selectedDate < today) {
    //     alert("Geçmiş tarihleri seçemezsiniz. Lütfen bugün veya sonrasında bir tarih seçin.");
    //     return;
    // }

    localStorage.setItem("lastOrigin", originId);
    localStorage.setItem("lastOriginName", $("#origin-input").val());
    localStorage.setItem("lastDestination", destinationId);
    localStorage.setItem("lastDestinationName", $("#destination-input").val());
    localStorage.setItem("lastDate", date);

    window.location.href =
        `journeys.html?origin=${originId}&destination=${destinationId}&date=${date}`;
});

// -------------------- SWAP BUTTON --------------------
$("#swap-btn").click(function () {
    const originInput = $("#origin-input");
    const destinationInput = $("#destination-input");
    
    const tempText = originInput.val();
    const tempId = originInput.data("id");
    
    originInput.val(destinationInput.val());
    originInput.data("id", destinationInput.data("id"));
    
    destinationInput.val(tempText);
    destinationInput.data("id", tempId);
});

// -------------------- LOCAL STORAGE --------------------
function loadLastSelections() {
    const originId = localStorage.getItem("lastOrigin");
    const destinationId = localStorage.getItem("lastDestination");
    const date = localStorage.getItem("lastDate");

    if (originId) {
        const origin = allLocations.find(loc => loc.id == originId);
        if (origin) {
            $("#origin-input").val(origin.name);
            $("#origin-input").data("id", origin.id);
        }
    }

    if (destinationId) {
        const destination = allLocations.find(loc => loc.id == destinationId);
        if (destination) {
            $("#destination-input").val(destination.name);
            $("#destination-input").data("id", destination.id);
        }
    }

    if (date) $("#date-input").val(date);

    // Bugün/Yarın butonları
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    $("#today-btn").click(function () {
        $("#date-input").val(todayStr);
    });

    $("#tomorrow-btn").click(function () {
        $("#date-input").val(tomorrowStr);
    });
}

// -------------------- BAŞLANGIÇ --------------------
$(document).ready(function () {
    const savedSession = localStorage.getItem("deviceSession");

    if (savedSession) {
        deviceSession = JSON.parse(savedSession);
        loadLocations();
    } else {
        createSession().then(() => loadLocations());
    }

    // default: bugün ve minimum tarih bugün
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    
    $("#date-input").attr("min", todayStr);
    $("#date-input").val(todayStr);
});
