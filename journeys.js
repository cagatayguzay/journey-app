let deviceSession = null;

const params = new URLSearchParams(window.location.search);
const originId = params.get("origin");
const destinationId = params.get("destination");
const date = params.get("date");

function getJourneys() {
    return $.ajax({
        url: "http://localhost:3001/api/journey/getbusjourneys",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        data: JSON.stringify({
            "device-session": {
                "session-id": deviceSession["session-id"],
                "device-id": deviceSession["device-id"]
            },
            date: new Date().toISOString(),
            language: "tr-TR",
            data: {
                "origin-id": originId,
                "destination-id": destinationId,
                "departure-date": date
            }
        })
    }).then(res => res.data);
}

function renderJourneys(list) {
    $("#journey-list").empty();

    if (list.length === 0) {
        $("#journey-list").html("<p>Sefer bulunamadı.</p>");
        return;
    }

    // İlk journey'den lokasyon bilgilerini al ve route-info'yu güncelle
    if (list.length > 0) {
        const originName = localStorage.getItem("lastOriginName") || list[0].journey.origin;
        const destinationName = localStorage.getItem("lastDestinationName") || list[0].journey.destination;
        const formattedDate = new Date(date).toLocaleDateString("tr-TR");
        $("#route-info").html(`
            <div class="route-header">
                <span class="origin">${originName}</span>
                <span class="arrow">→</span>
                <span class="destination">${destinationName}</span>
                <span class="separator">•</span>
                <span class="date">${formattedDate}</span>
            </div>
        `);
    }

    list.forEach(j => {
        const departure = new Date(j.journey.departure);
        const arrival = new Date(j.journey.arrival);
        const depTime = departure.toLocaleTimeString("tr-TR", {hour: "2-digit", minute: "2-digit"});
        const arrTime = arrival.toLocaleTimeString("tr-TR", {hour: "2-digit", minute: "2-digit"});
        
        $("#journey-list").append(`
            <li class="journey-card">
                <div class="journey-time-route">
                    <div class="time-box">
                        <span class="time">${depTime}</span>
                        <span class="label">KALKIŞ</span>
                        <span class="station">${j.journey.origin}</span>
                    </div>
                    <div class="route-line">
                        <span class="arrow">→</span>
                    </div>
                    <div class="time-box">
                        <span class="time">${arrTime}</span>
                        <span class="label">VARIŞ</span>
                        <span class="station">${j.journey.destination}</span>
                    </div>
                    <div class="price-box">
                        <span class="price">${j.journey["internet-price"]},00 ${j.journey.currency}</span>
                    </div>
                </div>
            </li>
        `);
    });
}

$(document).ready(function () {
    deviceSession = JSON.parse(localStorage.getItem("deviceSession"));

    $("#loading").removeClass("hidden");
    $("#journey-list").empty();

    getJourneys().then(list => {
        $("#loading").addClass("hidden");

        const selectedDate = date;

        const filteredList = list.filter(j => {
            const departureDate = new Date(j.journey.departure);
            const year = departureDate.getFullYear();
            const month = String(departureDate.getMonth() + 1).padStart(2, '0');
            const day = String(departureDate.getDate()).padStart(2, '0');
            const departureDateStr = `${year}-${month}-${day}`;
            return departureDateStr === selectedDate;
        });

        filteredList.sort((a, b) =>
            new Date(a.journey.departure) - new Date(b.journey.departure)
        );

        renderJourneys(filteredList);
    }).catch(err => {
        $("#loading").addClass("hidden");
        $('#journey-error').removeClass("d-none");
        $("#journey-error").text("Seferler yüklenirken hata oluştu. Lütfen daha sonra tekrar deneyin.");
        console.error("Error loading journeys:", err);
    });
});

$("#backBtn").click(function () {
    window.location.href = "index.html";
});
