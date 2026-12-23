
/* =========================================
   NEGÓCIOS LOCAIS — FUNCIONALIDADES
   GDT FUSCA
========================================= */


/* 01. MENU PARA CELULAR */

const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {

    menuToggle.addEventListener("click", () => {

        const isOpen = nav.classList.toggle("active");

        menuToggle.textContent = isOpen ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu" : "Abrir menu"
        );

    });

    nav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            nav.classList.remove("active");

            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Abrir menu");

        });

    });

}


/* 02. ELEMENTOS DA VITRINE */

const businessCards = document.querySelectorAll(".business-card");
const filterButtons = document.querySelectorAll(".filter-button");

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("business-search");
const searchCategory = document.getElementById("search-category");

const searchFeedback = document.getElementById("search-feedback");
const emptyState = document.getElementById("empty-state");
const clearSearch = document.getElementById("clear-search");

let activeCategory = "todos";


/* 03. FUNÇÃO DE FILTRAGEM */

function filterBusinesses() {

    const searchTerm = searchInput.value
        .trim()
        .toLocaleLowerCase("pt-BR");

    const selectedCategory = searchCategory.value;

    let visibleCount = 0;

    businessCards.forEach(card => {

        const name = card.querySelector("h3")?.textContent
            .toLocaleLowerCase("pt-BR") || "";

        const description = card.querySelector(".business-info p")?.textContent
            .toLocaleLowerCase("pt-BR") || "";

        const category = card.dataset.category;

        const matchesText =
            name.includes(searchTerm) ||
            description.includes(searchTerm);

        const matchesCategory =
            selectedCategory === "todos" ||
            category === selectedCategory;

        const matchesFilter =
            activeCategory === "todos" ||
            category === activeCategory;

        const isVisible =
            matchesText &&
            matchesCategory &&
            matchesFilter;

        card.classList.toggle("hidden", !isVisible);

        if (isVisible) {
            visibleCount++;
        }

    });


    // MOSTRAR OU ESCONDER AVISO DE RESULTADOS

    if (emptyState) {
        emptyState.hidden = visibleCount > 0;
    }


    // ATUALIZAR MENSAGEM

    if (searchFeedback) {

        if (visibleCount === 0) {

            searchFeedback.textContent =
                "Não encontramos resultados. Tente outra pesquisa.";

        } else if (searchTerm || selectedCategory !== "todos" || activeCategory !== "todos") {

            searchFeedback.textContent =
                `${visibleCount} negócio(s) encontrado(s).`;

        } else {

            searchFeedback.textContent =
                "Explore possibilidades e descubra novos negócios.";

        }

    }

}


/* 04. BOTÕES DE FILTRO */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        activeCategory = button.dataset.filter;

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        filterBusinesses();

    });

});


/* 05. FORMULÁRIO DE BUSCA */

if (searchForm) {

    searchForm.addEventListener("submit", event => {

        event.preventDefault();

        filterBusinesses();

        document.getElementById("negocios").scrollIntoView({
            behavior: "smooth"
        });

    });

}


/* 06. BUSCA EM TEMPO REAL */

if (searchInput) {

    searchInput.addEventListener("input", filterBusinesses);

}

if (searchCategory) {

    searchCategory.addEventListener("change", () => {

        activeCategory = "todos";

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === "todos"
            );

        });

        filterBusinesses();

    });

}


/* 07. CATEGORIAS DA PÁGINA INICIAL */

const categoryCards = document.querySelectorAll(".category-card");

categoryCards.forEach(card => {

    card.addEventListener("click", () => {

        const category = card.dataset.category;

        if (searchCategory) {
            searchCategory.value = category;
        }

        activeCategory = "todos";

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === "todos"
            );

        });

        filterBusinesses();

        document.getElementById("negocios").scrollIntoView({
            behavior: "smooth"
        });

    });

});


/* 08. LIMPAR PESQUISA */

if (clearSearch) {

    clearSearch.addEventListener("click", () => {

        searchInput.value = "";
        searchCategory.value = "todos";

        activeCategory = "todos";

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === "todos"
            );

        });

        filterBusinesses();

    });

}


/* 09. MÁSCARA DE WHATSAPP */

const whatsappInput = document.getElementById("business-whatsapp");

if (whatsappInput) {

    whatsappInput.addEventListener("input", () => {

        let numbers = whatsappInput.value.replace(/\D/g, "");

        numbers = numbers.substring(0, 11);

        if (numbers.length > 10) {

            whatsappInput.value = numbers.replace(
                /^(\d{2})(\d{5})(\d{4})$/,
                "($1) $2-$3"
            );

        } else if (numbers.length > 6) {

            whatsappInput.value = numbers.replace(
                /^(\d{2})(\d{4})(\d{0,4})$/,
                "($1) $2-$3"
            );

        } else if (numbers.length > 2) {

            whatsappInput.value = numbers.replace(
                /^(\d{2})(\d{0,5})$/,
                "($1) $2"
            );

        } else {

            whatsappInput.value = numbers;

        }

    });

}


/* 10. CADASTRO DE EMPREENDEDORES */

const businessForm = document.getElementById("business-form");

if (businessForm) {

    businessForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!businessForm.checkValidity()) {

            businessForm.reportValidity();
            return;

        }

        const formData = new FormData(businessForm);

        const business = {

            id: Date.now(),

            responsavel: formData.get("responsavel").trim(),

            negocio: formData.get("negocio").trim(),

            categoria: formData.get("categoria"),

            cidade: formData.get("cidade").trim(),

            whatsapp: formData.get("whatsapp").trim(),

            descricao: formData.get("descricao").trim(),

            dataCadastro: new Date().toISOString()

        };


        try {

            const savedBusinesses = JSON.parse(
                localStorage.getItem("negociosLocaisCadastros") || "[]"
            );

            if (!Array.isArray(savedBusinesses)) {
                throw new Error("Formato de cadastro inválido.");
            }

            savedBusinesses.push(business);

            localStorage.setItem(
                "negociosLocaisCadastros",
                JSON.stringify(savedBusinesses)
            );


            alert(
                "Cadastro registrado com sucesso neste navegador!\n\n" +
                "Obrigado por apresentar seu negócio ao Negócios Locais."
            );

            businessForm.reset();

        } catch (error) {

            console.error("Erro ao registrar cadastro:", error);

            alert(
                "Não foi possível registrar o cadastro neste navegador. " +
                "Verifique o armazenamento e tente novamente."
            );

        }

    });

}


/* 11. ANO AUTOMÁTICO NO CONSOLE */

console.log(
    "%cNEGÓCIOS LOCAIS",
    "background:#173D32;color:#F47B43;padding:10px;font-size:18px;font-weight:bold;"
);

console.log(
    "Uma criação GDT Fusca — Gestão, Design e Tendência."
);
