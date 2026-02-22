let donors = JSON.parse(localStorage.getItem("donors")) || [];

function save(){
    localStorage.setItem("donors", JSON.stringify(donors));
}

function getLocation(callback){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(
            pos => callback(pos.coords.latitude, pos.coords.longitude),
            err => alert("Please allow location access in browser settings")
        );
    } else {
        alert("Location not supported");
    }
}

function addDonor(){
    let name = document.getElementById("name").value;
    let phone = document.getElementById("phone").value;
    let place = document.getElementById("location").value;
    let group = document.getElementById("group").value;
    let units = document.getElementById("units").value;

    if(name=="" || phone=="" || place=="" || units==""){
        alert("Fill all fields");
        return;
    }

    getLocation((lat, lon)=>{
        donors.push({name, phone, place, group, units:parseInt(units), lat, lon});
        save();
        alert("Donor Added Successfully ✅");

        document.getElementById("name").value="";
        document.getElementById("phone").value="";
        document.getElementById("location").value="";
        document.getElementById("units").value="";
    });
}

function distance(lat1, lon1, lat2, lon2){
    let R = 6371;
    let dLat = (lat2-lat1) * Math.PI/180;
    let dLon = (lon2-lon1) * Math.PI/180;

    let a =
        Math.sin(dLat/2)*Math.sin(dLat/2) +
        Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180) *
        Math.sin(dLon/2)*Math.sin(dLon/2);

    let c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R*c;
}

function searchBlood(){
    let group = document.getElementById("searchGroup").value;

    getLocation((myLat, myLon)=>{
        let list = donors.filter(d=>d.group == group);

        list.forEach(d=>{
            d.dist = distance(myLat, myLon, d.lat, d.lon);
        });

        list.sort((a,b)=>a.dist - b.dist);

        let html="";
        let total=0;

        list.forEach(d=>{
            total += d.units;

            let msg = encodeURIComponent(`Hi, I need ${d.group} blood urgently. Please help.`);

            html += `
            <div class="card">
                <b>${d.name}</b> (${d.group})<br>
                📍 ${d.place}<br>
                📏 ${d.dist.toFixed(2)} km<br>
                🩸 Units: ${d.units}<br>
                <a href="tel:${d.phone}">📞 Call</a><br>
                <a href="https://wa.me/91${d.phone}?text=${msg}" target="_blank">💬 WhatsApp</a>
            </div>
            `;
        });

        document.getElementById("results").innerHTML = html || "No donors found";
        document.getElementById("total").innerHTML = "Total Units: " + total;
    });
}

function sendEmergency(){
    let group = document.getElementById("emGroup").value;
    let hospital = document.getElementById("emHospital").value;
    let location = document.getElementById("emLocation").value;

    if(group=="" || hospital=="" || location==""){
        alert("Fill emergency details");
        return;
    }

    let message = encodeURIComponent(
`🚨 URGENT BLOOD REQUIRED 🚨
Blood Group: ${group}
Hospital: ${hospital}
Location: ${location}`);

    window.open("https://wa.me/?text=" + message);
}

function getLocationDisplay(){
    getLocation((lat, lon)=>{
        document.getElementById("myLocation").innerHTML =
        "📍 Latitude: " + lat + "<br>Longitude: " + lon;
    });
}

function findHospitals(){
    window.open("https://www.google.com/maps/search/hospitals+near+me");
}