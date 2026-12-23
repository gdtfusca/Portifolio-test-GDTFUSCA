
// ==================================
// FUSCA STUDIO - JAVASCRIPT
// ==================================

// 1. Mensagem no console
console.log("Fusca Studio iniciado! 🚀");


// 2. Animação de entrada das seções
const observer = new IntersectionObserver((entries) => {

    entries.forEach((entry) => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

        }

    });

}, {
    threshold: 0.15
});


// 3. Observar todas as seções
document.querySelectorAll("section").forEach((section) => {

    section.classList.add("reveal");

    observer.observe(section);

});


// Atualização automática do ano

const yearElement = document.getElementById("current-year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// 5. Mensagem ao clicar no botão de contato
const contactButton = document.querySelector("#contact-button");

if (contactButton) {

    contactButton.addEventListener("click", () => {

        alert("Obrigado pelo interesse! Vamos conversar? 😁");

    });

}
