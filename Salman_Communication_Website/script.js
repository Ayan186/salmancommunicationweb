/* =====================================================
   SALMAN COMMUNICATION
   Premium Landing Page
   Part 1/2
===================================================== */

const CONFIG = {

    shopName: "Salman Communication",

    tagline: "Premium Mobile Store | Smartphones | Accessories",

    logo: "assets/logo-Picsart-BackgroundRemover.png",

    address: "Shop No.14, Boat Basin, Clifton Block 5, Karachi",

    social: {

        whatsapp: "https://wa.me/923343116060",

        instagram: "https://www.instagram.com/salmancommunication1?igsh=eXVpdjcwMjNobTIz",

        facebook: "https://www.facebook.com/share/1DWZUdEogC/",

        tiktok: "https://www.tiktok.com/@salman.communication",

        website: "https://yourwebsite.com",

        review: "https://g.page/r/CcAwqbNyBbiUEAE/review",

        location: "https://www.google.com/maps/place/Salman+Communication/@24.8269128,67.0305869,58m/data=!3m1!1e3!4m6!3m5!1s0x3eb33d389c8678c7:0x94b80572b3a930c0!8m2!3d24.8269303!4d67.0306625!16s%2Fg%2F11nr350xdb?entry=ttu&g_ep=EgoyMDI2MDcwOC4wIKXMDSoASAFQAw%3D%3D"

    }

};

/* ======================================
   Populate Content
====================================== */

const logo = document.getElementById("logo");
const shopName = document.getElementById("shopName");
const tagline = document.getElementById("tagline");
const address = document.getElementById("address");

logo.src = CONFIG.logo;
logo.alt = CONFIG.shopName;

shopName.textContent = CONFIG.shopName;
tagline.textContent = CONFIG.tagline;
address.textContent = CONFIG.address;

/* ======================================
   Social Buttons
====================================== */

document.getElementById("instagramBtn").href =
CONFIG.social.instagram;

document.getElementById("facebookBtn").href =
CONFIG.social.facebook;

document.getElementById("whatsappBtn").href =
CONFIG.social.whatsapp;

document.getElementById("tiktokBtn").href =
CONFIG.social.tiktok;

/* ======================================
   Main Links
====================================== */

const links = [

{
id:"whatsapp",
title:"Chat on WhatsApp",
icon:"fab fa-whatsapp",
url:CONFIG.social.whatsapp
},

{
id:"instagram",
title:"Instagram",
icon:"fab fa-instagram",
url:CONFIG.social.instagram
},

{
id:"facebook",
title:"Facebook",
icon:"fab fa-facebook-f",
url:CONFIG.social.facebook
},

{
id:"tiktok",
title:"TikTok",
icon:"fab fa-tiktok",
url:CONFIG.social.tiktok
},

{
id:"website",
title:"Visit Website",
icon:"fas fa-globe",
url:CONFIG.social.website
},

{
id:"review",
title:"Google Reviews",
icon:"fas fa-star",
url:CONFIG.social.review
},

{
id:"location",
title:"Shop Location",
icon:"fas fa-location-dot",
url:CONFIG.social.location
}

];

const container =
document.getElementById("linksContainer");

/* ======================================
   Create Buttons
====================================== */

links.forEach((item,index)=>{

const button=document.createElement("a");

button.href=item.url;

button.target="_blank";

button.className="link-btn";

/* analytics tags (read by analytics.js) */
button.dataset.track=item.id;
button.dataset.title=item.title;
button.dataset.placement="button";

button.style.animationDelay=`${index*120}ms`;

button.innerHTML=`

<div class="link-left">

<i class="${item.icon}"></i>

<span>${item.title}</span>

</div>

<div class="arrow">

<i class="fas fa-arrow-right"></i>

</div>

`;

container.appendChild(button);

});

/* ======================================
   Ripple Effect
====================================== */

document.addEventListener("click",(e)=>{

const btn=e.target.closest(".link-btn");

if(!btn) return;

const ripple=document.createElement("span");

const rect=btn.getBoundingClientRect();

const size=Math.max(btn.clientWidth,btn.clientHeight);

ripple.style.width=size+"px";
ripple.style.height=size+"px";

ripple.style.position="absolute";
ripple.style.left=e.clientX-rect.left-size/2+"px";
ripple.style.top=e.clientY-rect.top-size/2+"px";

ripple.style.borderRadius="50%";

ripple.style.background=
"rgba(199,146,69,.35)";

ripple.style.transform="scale(0)";
ripple.style.opacity="1";

ripple.style.pointerEvents="none";

ripple.style.transition=
"transform .7s ease, opacity .7s ease";

btn.appendChild(ripple);

requestAnimationFrame(()=>{

ripple.style.transform="scale(3.5)";
ripple.style.opacity="0";

});

setTimeout(()=>{

ripple.remove();

},700);

});

/* ======================================
   Stagger Animation
====================================== */

const observer=new IntersectionObserver(entries=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

entry.target.animate([

{

opacity:0,

transform:"translateY(30px)"

},

{

opacity:1,

transform:"translateY(0)"

}

],{

duration:700,

fill:"forwards",

easing:"ease"

});

observer.unobserve(entry.target);

}

});

});

document.querySelectorAll(".link-btn").forEach(btn=>{

observer.observe(btn);

});

/* =====================================================
   PART 2/2
   Premium Effects & Final Polish
===================================================== */

/* ======================================
   Premium Mouse Spotlight
====================================== */

const card = document.querySelector(".glass-card");

document.addEventListener("mousemove", (e) => {

    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (
        x >= 0 &&
        y >= 0 &&
        x <= rect.width &&
        y <= rect.height
    ) {

        card.style.background = `
        radial-gradient(
            circle at ${x}px ${y}px,
            rgba(199,146,69,.18),
            rgba(255,255,255,.88) 35%,
            rgba(255,255,255,.82) 100%
        )
        `;

    } else {

        card.style.background = "var(--glass)";

    }

});

/* ======================================
   Card Tilt Effect
====================================== */

card.addEventListener("mousemove", (e) => {

    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateX = ((y / rect.height) - .5) * -6;
    const rotateY = ((x / rect.width) - .5) * 6;

    card.style.transform = `
        perspective(1000px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translateY(-6px)
    `;

});

card.addEventListener("mouseleave", () => {

    card.style.transform = "";

    card.style.background = "var(--glass)";

});

/* ======================================
   Floating Logo
====================================== */

const logoImage = document.getElementById("logo");

logoImage.addEventListener("mouseenter", () => {

    logoImage.style.transform = "scale(1.08) rotate(-2deg)";

});

logoImage.addEventListener("mouseleave", () => {

    logoImage.style.transform = "";

});

/* ======================================
   Social Hover Glow
====================================== */

document.querySelectorAll(".socials a").forEach(icon => {

    icon.addEventListener("mouseenter", () => {

        icon.style.boxShadow =
            "0 12px 35px rgba(199,146,69,.35)";

    });

    icon.addEventListener("mouseleave", () => {

        icon.style.boxShadow = "";

    });

});

/* ======================================
   Button Hover Sound Ready
   (Optional)
====================================== */

// Place your sound here if needed
// new Audio("hover.mp3").play();

/* ======================================
   Smooth Page Load
====================================== */

window.addEventListener("load", () => {

    document.body.style.opacity = "0";

    requestAnimationFrame(() => {

        document.body.style.transition =
            "opacity .8s ease";

        document.body.style.opacity = "1";

    });

});

/* ======================================
   Lazy External Links
====================================== */

document.querySelectorAll("a[target='_blank']").forEach(link => {

    link.rel = "noopener noreferrer";

});

/* ======================================
   Keyboard Accessibility
====================================== */

document.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        const active = document.activeElement;

        if (active.classList.contains("link-btn")) {

            active.click();

        }

    }

});

/* ======================================
   Console Branding
====================================== */

console.clear();

console.log(
    "%cSALMAN COMMUNICATION",
    "color:#082A63;font-size:26px;font-weight:bold;"
);

console.log(
    "%cPremium Mobile Store",
    "color:#C79245;font-size:15px;font-weight:600;"
);

console.log(
    "%cDesigned with ❤",
    "color:#666;font-size:13px;"
);

/* ======================================
   Future Ready
====================================== */

// Product Slider
// Dark Mode
// Search
// Multi Language
// Online Store
// Cart
// Firebase
// Analytics

/* ======================================
   End of Script
====================================== */