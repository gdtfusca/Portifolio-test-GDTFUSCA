// ==========================================
// STUDIO. — JAVASCRIPT
// GDT FUSCA
// ==========================================


// 1. MENU PARA CELULAR

const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {

    menuToggle.addEventListener("click", () => {

        nav.classList.toggle("active");

        const aberto = nav.classList.contains("active");

        menuToggle.textContent = aberto ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", aberto);

    });

    nav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            nav.classList.remove("active");

            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

}


// 2. FILTROS DO PORTFÓLIO

const filterButtons = document.querySelectorAll(".filter-button");
const portfolioCards = document.querySelectorAll(".portfolio-card");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        const categoria = button.dataset.filter;

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        portfolioCards.forEach(card => {

            const corresponde =
                categoria === "todos" ||
                card.dataset.category === categoria;

            card.classList.toggle("hidden", !corresponde);

        });

    });

});


// 3. JANELA DE DETALHES DOS PROJETOS

const projectModal = document.getElementById("project-modal");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalClose = document.getElementById("modal-close");

const projectButtons = document.querySelectorAll(".project-details");

function fecharModal() {

    if (!projectModal) return;

    projectModal.classList.remove("active");
    projectModal.setAttribute("aria-hidden", "true");

}


projectButtons.forEach(button => {

    button.addEventListener("click", () => {

        const titulo = button.dataset.title;
        const descricao = button.dataset.description;

        modalTitle.textContent = titulo;
        modalDescription.textContent = descricao;

        projectModal.classList.add("active");
        projectModal.setAttribute("aria-hidden", "false");

    });

});


if (modalClose) {
    modalClose.addEventListener("click", fecharModal);
}


if (projectModal) {

    projectModal.addEventListener("click", event => {

        if (event.target === projectModal) {
            fecharModal();
        }

    });

}


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        fecharModal();
    }

});


// 4. FORMULÁRIO DE CONTATO

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.checkValidity()) {

            contactForm.reportValidity();
            return;

        }

        const briefing = {

            nome: document.getElementById("nome").value.trim(),

            email: document.getElementById("email").value.trim(),

            empresa: document.getElementById("empresa").value.trim(),

            servico: document.getElementById("servico").value,

            orcamento: document.getElementById("orcamento").value,

            mensagem: document.getElementById("mensagem").value.trim(),

            data: new Date().toLocaleString("pt-BR")

        };


        // ARMAZENAMENTO DEMONSTRATIVO NO NAVEGADOR

        try {

            const briefings = JSON.parse(
                localStorage.getItem("studioBriefings") || "[]"
            );

            briefings.push(briefing);

            localStorage.setItem(
                "studioBriefings",
                JSON.stringify(briefings)
            );

            // REDIRECIONAMENTO

            window.location.href = "agradecimento.html";

        } catch (erro) {

            console.error("Erro ao salvar briefing:", erro);

            alert(
                "Não foi possível salvar o briefing neste navegador. Tente novamente."
            );

        }

    });

}


// ==========================================
// FIM DO JAVASCRIPT
// ==========================================
