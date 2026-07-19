
// 1. Base Locations Setup
var locations = [
    { id:1,  name:"Main Gate",      icon:"🚪",    lat:23.244744596471694, lng:77.39650745875937, info:"Main entrance of S.V. Polytechnic College. Security cabin is here." },
    { id:2,  name:"Library",        icon:"📚",    lat:23.245747033036583, lng:77.3964682888144,  info:"College library with books, journals." },
    { id:3,  name:"Principal Office",icon:"🏛️",   lat:23.245113663095797, lng:77.39653199127848, info:"Principal office, admin office." },
    { id:4,  name:"Canteen",        icon:"🍽️",    lat:23.244837246927613, lng:77.39611226362439, info:"College canteen. Open from 10AM to 5PM." },
    { id:5,  name:"CSE Department", icon:"💻",    lat:23.245717758150082, lng:77.39635867014636, info:"Computer Science and Engineering department. First floor." },
    { id:6,  name:"IT Department",  icon:"🖥️",    lat:23.24540969914591,  lng:77.39616622165035, info:"Information Technology department. first floor." },
    { id:7,  name:"MOM Department", icon:"⚙️",    lat:23.246081266858578, lng:77.39663694932956, info:"MOM department first floor." },
    { id:8,  name:"Sports Ground",  icon:"⚽",    lat:23.241746206931225, lng:77.3912121815994,  info:"Cricket, football ground." },
    { id:9,  name:"Auditorium",     icon:"🎭",    lat:23.245046188609905, lng:77.39627619220626, info:"Main auditorium for college events and seminars." },
    { id:10, name:"Hostel",         icon:"🏠",    lat:23.2413894639161,  lng:77.3906797631158,  info:"Girls hostel with 24 hour security." },
    { id:11, name:"Pharmacy",       icon:"🏥",    lat:23.246427323019944, lng:77.39690497818903, info:"Pharmacy building." },
    { id:12, name:"Parking Area",   icon:"🅿️",    lat:23.246161161505476, lng:77.39632025663498, info:"Parking for bikes and cars." }
];

// 2. Mapping Manual Pathway Links (Internal Network)
// This maps paths from specific locations to shared central points.
// Node "A": Central path intersection near the main block courtyard.
// Node "B": Outlying path branch leading towards the Ground and Hostel.
var centralNodes = {
    A: [23.245000, 77.396350],
    B: [23.243000, 77.393000]
};

var customPaths = {
    // From Main Gate (1) to Main Courtyard Intersection (A)
    1: [ [23.244744, 77.396507], [23.244850, 77.396500], centralNodes.A ],
    // From Library (2) to Courtyard Intersection (A)
    2: [ [23.245747, 77.396468], [23.245400, 77.396450], centralNodes.A ],
    // From Principal (3) to Courtyard Intersection (A)
    3: [ [23.245113, 77.396531], centralNodes.A ],
    // From Canteen (4) to Courtyard Intersection (A)
    4: [ [23.244837, 77.396112], [23.244950, 77.396150], centralNodes.A ],
    // From CSE (5) to Courtyard Intersection (A)
    5: [ [23.245717, 77.396358], centralNodes.A ],
    // From IT (6) to Courtyard Intersection (A)
    6: [ [23.245409, 77.396166], centralNodes.A ],
    // From MOM (7) to Courtyard Intersection (A)
    7: [ [23.246081, 77.396636], [23.245600, 77.396400], centralNodes.A ],
    // From Auditorium (9) to Courtyard Intersection (A)
    9: [ [23.245046, 77.396276], centralNodes.A ],
    // From Pharmacy (11) to Courtyard Intersection (A)
    11: [ [23.246427, 77.396904], [23.245600, 77.396400], centralNodes.A ],
    // From Parking (12) to Courtyard Intersection (A)
    12: [ [23.246161, 77.396320], [23.245600, 77.396400], centralNodes.A ],

    // Far away locations connect through intermediate Point B
    // Sports Ground (8)
    8: [ [23.241746, 77.391212], centralNodes.B, centralNodes.A ],
    // Hostel (10)
    10: [ [23.241389, 77.390679], centralNodes.B, centralNodes.A ]
};

// Initialize Map
var myMap = L.map("map", { zoomSnap: 0.5, zoomDelta: 0.5, maxZoom: 19 }).setView([23.244752, 77.396521], 17);

var normalMap = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(myMap);
var satelliteMap = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Esri", maxNativeZoom: 19, maxZoom: 19 });

L.control.layers({ "Normal Map": normalMap, "Satellite View": satelliteMap }).addTo(myMap);

var collegeMarker = L.marker([23.24469233466857, 77.39649728242381]).addTo(myMap).bindPopup("<b>🎓 S.V. Polytechnic College</b>");

var markers = {};

// Populating elements and UI markers
for (var i = 0; i < locations.length; i++) {
    var loc = locations[i];
    var popupText = "<b>" + loc.icon + " " + loc.name + "</b><br>" + loc.info;
    
    var marker = L.marker([loc.lat, loc.lng]).addTo(myMap).bindPopup(popupText);
    marker.on('click', makeClickHandler(loc));
    markers[loc.id] = marker;

    // Options inside selectors
    var opt1 = document.createElement('option'); opt1.value = loc.id; opt1.text = loc.icon + " " + loc.name;
    document.getElementById('fromPlace').appendChild(opt1);
    
    var opt2 = document.createElement('option'); opt2.value = loc.id; opt2.text = loc.icon + " " + loc.name;
    document.getElementById('toPlace').appendChild(opt2);

    // List item inside left panel
    var item = document.createElement('div');
    item.className = 'location-item';
    item.innerHTML = '<span>' + loc.icon + '</span> ' + loc.name;
    item.onclick = makeListClickHandler(loc);
    document.getElementById('locationList').appendChild(item);
}

// Custom Polyline Container
var activePolyline = null;

// Custom Router Engine Logic
function getRoute() {
    var fromId = parseInt(document.getElementById('fromPlace').value);
    var toId = parseInt(document.getElementById('toPlace').value);

    if (!fromId || !toId) {
        alert('Please select both starting point and destination!');
        return;
    }
    if (fromId == toId) {
        alert('Starting point and destination cannot be same!');
        return;
    }

    // Clear old drawn routes
    clearRoute();

    // Extract the custom node pathways
    var pathFromCentral = customPaths[fromId];
    var pathToCentral = customPaths[toId];

    if (!pathFromCentral || !pathToCentral) {
        alert("Routing path elements missing for these spots.");
        return;
    }

    // Generate full path array: 
    // 1. Start point moves forward up to Central Node A
    var fullPath = [...pathFromCentral]; 
    
    // 2. Reverse destination path so it goes from Central Node A outward to the target location
    var returnBranch = [...pathToCentral].reverse();
    
    // Remove matching overlapping Central intersection item to form one clean array
    returnBranch.shift(); 
    fullPath = fullPath.concat(returnBranch);

    // Convert raw arrays into proper Leaflet LatLng coordinate points
    var pointArray = fullPath.map(function(coord) {
        return L.latLng(coord[0], coord[1]);
    });

    // 3. Draw the custom line
    activePolyline = L.polyline(pointArray, {
        color: '#d32f2f',       // Distinct Crimson Red color
        weight: 6,              // Thickness of path line
        opacity: 0.85,
        dashArray: '5, 10'      // Creates a dashed modern walking path effect
    }).addTo(myMap);

    // Snap view window around the pathway
    myMap.fitBounds(activePolyline.getBounds(), { padding: [40, 40] });
}

function clearRoute() {
    if (activePolyline !== null) {
        myMap.removeLayer(activePolyline);
        activePolyline = null;
        // window.location.reload();
    }
}

// Supporting UI and Map controls functions
function makeClickHandler(loc) { return function() { showInfo(loc); }; }
function makeListClickHandler(loc) {
    return function() {
        myMap.flyTo([loc.lat, loc.lng], 18);
        markers[loc.id].openPopup();
        showInfo(loc);
    };
}
function showInfo(loc) {
    document.getElementById('infoBox').style.display = 'block';
    document.getElementById('infoName').innerHTML = loc.icon + ' ' + loc.name;
    document.getElementById('infoDesc').innerHTML = loc.info;
}
function goToCollege() { myMap.flyTo([23.24469233466857, 77.39649728242381], 17); collegeMarker.openPopup(); }

function searchLocation() {
    var input = document.getElementById('searchInput').value.toLowerCase();
    var results = document.getElementById('searchResults');
    results.innerHTML = '';
    if (input == '') return;
    for (var i = 0; i < locations.length; i++) {
        var loc = locations[i];
        if (loc.name.toLowerCase().indexOf(input) !== -1) {
            var item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = loc.icon + ' ' + loc.name;
            item.onclick = makeSearchClick(loc);
            results.appendChild(item);
        }
    }
}
function makeSearchClick(loc) {
    return function() {
        myMap.flyTo([loc.lat, loc.lng], 18);
        markers[loc.id].openPopup();
        showInfo(loc);
        document.getElementById('searchInput').value = loc.name;
        document.getElementById('searchResults').innerHTML = '';
    };
}

