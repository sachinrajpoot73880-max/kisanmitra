let months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
let today = new Date();
function makeCalendar() {
    let year = document.getElementById("year").value;
    let result = document.getElementById("result");
    result.innerHTML = "";
    for (let m = 0; m < 12; m++) {
        let firstDay = new Date(year, m, 1).getDay();
        firstDay = (firstDay + 6) % 7; // Monday se start
        let daysInMonth = new Date(year, m + 1, 0).getDate();
        let html = "<table><tr><th colspan='7'>" + months[m] + " " + year + "</th></tr>";
        html += "<tr class='week'><td>Mo</td><td>Tu</td><td>We</td><td>Th</td><td>Fr</td><td>Sa</td><td class = 'sunday'>Su</td></tr><tr>";
        for (let i = 0; i < firstDay; i++) html += "<td></td>";
        for (let d = 1; d <= daysInMonth; d++) {
            let isToday = (d == today.getDate() && m == today.getMonth() && year == today.getFullYear());
            let classes = [];
            if (isToday) classes.push("today");
            if ((firstDay + d) % 7 == 0) classes.push("sunday");

            let classAttr = classes.length ? " class='" + classes.join(" ") + "'" : "";
            html += "<td" + classAttr + ">" + d + "</td>";
            if ((firstDay + d) % 7 == 0) html += "</tr><tr>";
        }
        html += "</tr></table>";
        result.innerHTML += html;
    }
}
function prevYear() {
    document.getElementById("year").value--;
    makeCalendar();
}
function nextYear() {
    document.getElementById("year").value++;
    makeCalendar();
}
makeCalendar();
