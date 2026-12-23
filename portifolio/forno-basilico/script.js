
/* ==========================================
   FORNO & BASILICO
   Sistema geral do site
   Desenvolvido por GDT Fusca
========================================== */


/* ==========================================
   1. MENU PARA CELULAR
========================================== */

const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
        nav.classList.toggle("open");

        menuToggle.textContent =
            nav.classList.contains("open") ? "✕" : "☰";
    });

    document.querySelectorAll(".nav a").forEach(link => {
        link.addEventListener("click", () => {
            nav.classList.remove("open");
            menuToggle.textContent = "☰";
        });
    });
}


/* ==========================================
   2. MODAL DE DEMONSTRAÇÃO
========================================== */

const modal = document.getElementById("demo-modal");
const modalMessage = document.getElementById("modal-message");

function openModal(message) {
    if (!modal || !modalMessage) return;

    modalMessage.textContent = message;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
}

function hideModal() {
    if (!modal) return;

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".demo-button").forEach(button => {
    button.addEventListener("click", () => {
        openModal(
            button.dataset.message ||
            "Este é apenas um modelo de portfólio."
        );
    });
});

document.getElementById("modal-close")
    ?.addEventListener("click", hideModal);

document.getElementById("modal-ok")
    ?.addEventListener("click", hideModal);

modal?.addEventListener("click", event => {
    if (event.target === modal) hideModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") hideModal();
});


/* ==========================================
   3. CARRINHO DE COMPRAS
========================================== */

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("fornoCart"));

        return Array.isArray(cart) ? cart : [];

    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("fornoCart", JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + Number(item.quantity);
    }, 0);

    const counter = document.getElementById("cart-count");

    if (counter) {
        counter.textContent = total;
    }
}


/* ==========================================
   4. ADICIONAR PRODUTOS
========================================== */

document.querySelectorAll(".add-cart").forEach(button => {

    button.addEventListener("click", () => {

        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        if (!name || !Number.isFinite(price) || price <= 0) {
            openModal("Não foi possível adicionar este produto.");
            return;
        }

        const cart = getCart();

        const existingProduct = cart.find(item => item.name === name);

        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        saveCart(cart);
        updateCartCount();

        openModal(`${name} foi adicionado ao seu carrinho! 🍕`);
    });

});


/* ==========================================
   5. FILTRO DE CATEGORIAS
========================================== */

const filterButtons = document.querySelectorAll(".filter-button");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.category;

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        productCards.forEach(card => {

            const matches =
                category === "todas" ||
                card.dataset.category === category;

            card.classList.toggle("hidden", !matches);
        });

    });

});


/* ==========================================
   6. FORMATAÇÃO DE VALORES
========================================== */

function formatMoney(value) {
    return Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


/* ==========================================
   7. PROTEÇÃO DE TEXTO HTML
========================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


/* ==========================================
   8. EXIBIR PEDIDOS
========================================== */

function renderOrder() {

    const container = document.getElementById("order-items");

    if (!container) return;

    const cart = getCart();

    const emptyMessage = document.getElementById("empty-cart");
    const checkoutButton = document.getElementById("checkout-button");

    container.innerHTML = "";

    if (cart.length === 0) {

        if (emptyMessage) emptyMessage.hidden = false;

        if (checkoutButton) {
            checkoutButton.disabled = true;
            checkoutButton.style.opacity = ".5";
        }

    } else {

        if (emptyMessage) emptyMessage.hidden = true;

        if (checkoutButton) {
            checkoutButton.disabled = false;
            checkoutButton.style.opacity = "1";
        }

    }

    cart.forEach((item, index) => {

        const article = document.createElement("article");

        article.className = "order-item";

        article.innerHTML = `
            <div>
                <h4>${escapeHTML(item.name)}</h4>

                <p>
                    ${formatMoney(item.price)} por unidade
                </p>

                <div class="quantity-controls">

                    <button
                        type="button"
                        data-action="decrease"
                        data-index="${index}">
                        −
                    </button>

                    <span>${Number(item.quantity)}</span>

                    <button
                        type="button"
                        data-action="increase"
                        data-index="${index}">
                        +
                    </button>

                </div>

                <button
                    type="button"
                    class="remove-item"
                    data-action="remove"
                    data-index="${index}">
                    Remover produto
                </button>

            </div>

            <div class="order-item-price">
                ${formatMoney(item.price * item.quantity)}
            </div>
        `;

        container.appendChild(article);

    });

    calculateOrder();
}


/* ==========================================
   9. ALTERAR QUANTIDADES
========================================== */

document.getElementById("order-items")
    ?.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const index = Number(button.dataset.index);
        const action = button.dataset.action;

        const cart = getCart();
        const item = cart[index];

        if (!item) return;

        if (action === "increase") {
            item.quantity++;
        }

        if (action === "decrease") {

            item.quantity--;

            if (item.quantity <= 0) {
                cart.splice(index, 1);
            }

        }

        if (action === "remove") {
            cart.splice(index, 1);
        }

        saveCart(cart);

        updateCartCount();

        renderOrder();

    });


/* ==========================================
   10. CALCULAR PEDIDO
========================================== */

function calculateOrder() {

    const cart = getCart();

    const subtotal = cart.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    // Entrega fictícia
    const delivery =
        subtotal === 0 ? 0 :
        subtotal >= 100 ? 0 : 7.90;

    const total = subtotal + delivery;

    const subtotalElement = document.getElementById("subtotal");
    const deliveryElement = document.getElementById("delivery-fee");
    const totalElement = document.getElementById("order-total");

    if (subtotalElement) {
        subtotalElement.textContent = formatMoney(subtotal);
    }

    if (deliveryElement) {
        deliveryElement.textContent =
            subtotal >= 100 && subtotal > 0
                ? "Grátis"
                : formatMoney(delivery);
    }

    if (totalElement) {
        totalElement.textContent = formatMoney(total);
    }

    return {
        subtotal,
        delivery,
        total
    };

}


/* ==========================================
   11. ELEMENTOS DO FORMULÁRIO
========================================== */

const checkoutForm = document.getElementById("checkout-form");

const cepInput = document.getElementById("customer-cep");
const cepButton = document.getElementById("cep-button");
const cepStatus = document.getElementById("cep-status");

let cepLookupValid = false;
let lastCepSearched = "";
let cepTimer = null;
let cepRequestId = 0;


/* ==========================================
   12. CONSULTAR CEP - VIACEP
========================================== */

function showCepStatus(message, type) {

    if (!cepStatus) return;

    cepStatus.textContent = message;
    cepStatus.className = "cep-status " + type;

}

async function searchCEP() {

    if (!cepInput || !cepButton) return false;

    const cep = cepInput.value.replace(/\D/g, "");

    if (cep.length !== 8) {

        cepLookupValid = false;

        showCepStatus(
            "Digite um CEP com 8 números.",
            "error"
        );

        return false;
    }

    if (cep === lastCepSearched && cepLookupValid) {
        return true;
    }

    const requestId = ++cepRequestId;

    cepLookupValid = false;

    cepButton.disabled = true;
    cepButton.textContent = "Buscando...";

    showCepStatus("Consultando endereço...", "loading");

    try {

        const response = await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
        );

        if (!response.ok) {
            throw new Error("Falha na consulta.");
        }

        const data = await response.json();

        // Ignora respostas de consultas antigas
        if (requestId !== cepRequestId) return false;

        if (data.erro) {
            throw new Error("CEP não encontrado.");
        }

        const address = document.getElementById("customer-address");
        const neighborhood = document.getElementById("customer-neighborhood");

        if (address) {
            address.value = data.logradouro || "";
            clearFieldError(address);
        }

        if (neighborhood) {
            neighborhood.value = data.bairro || "";
            clearFieldError(neighborhood);
        }

        lastCepSearched = cep;
        cepLookupValid = true;

        const location = [
            data.localidade,
            data.uf
        ].filter(Boolean).join(" / ");

        showCepStatus(
            `✓ Endereço encontrado! ${location}`,
            "success"
        );

        return true;

    } catch (error) {

        if (requestId !== cepRequestId) return false;

        cepLookupValid = false;
        lastCepSearched = "";

        showCepStatus(
            error.message === "CEP não encontrado."
                ? "CEP não encontrado. Confira os números."
                : "Não foi possível consultar. Verifique sua internet e tente novamente.",
            "error"
        );

        return false;

    } finally {

        if (requestId === cepRequestId) {
            cepButton.disabled = false;
            cepButton.textContent = "Buscar CEP";
        }

    }

}


/* ==========================================
   13. MÁSCARA E BUSCA AUTOMÁTICA DE CEP
========================================== */

cepInput?.addEventListener("input", event => {

    let numbers = event.target.value
        .replace(/\D/g, "")
        .slice(0, 8);

    if (numbers.length > 5) {
        numbers = numbers.replace(
            /^(\d{5})(\d+)/,
            "$1-$2"
        );
    }

    event.target.value = numbers;

    // Invalida a consulta anterior
    cepRequestId++;
    cepLookupValid = false;
    lastCepSearched = "";

    showCepStatus("", "");

    clearTimeout(cepTimer);

    // Consulta automática quando completar 8 dígitos
    if (numbers.replace(/\D/g, "").length === 8) {

        cepTimer = setTimeout(() => {
            searchCEP();
        }, 500);

    }

});

cepButton?.addEventListener("click", searchCEP);


/* ==========================================
   14. MÁSCARA DE TELEFONE
========================================== */

const phoneInput = document.getElementById("customer-phone");

phoneInput?.addEventListener("input", event => {

    let numbers = event.target.value
        .replace(/\D/g, "")
        .slice(0, 11);

    if (numbers.length > 10) {

        numbers = numbers.replace(
            /^(\d{2})(\d{5})(\d{4})$/,
            "($1) $2-$3"
        );

    } else if (numbers.length > 6) {

        numbers = numbers.replace(
            /^(\d{2})(\d{4})(\d{0,4})$/,
            "($1) $2-$3"
        );

    } else if (numbers.length > 2) {

        numbers = numbers.replace(
            /^(\d{2})(\d+)/,
            "($1) $2"
        );

    } else if (numbers.length > 0) {

        numbers = "(" + numbers;

    }

    event.target.value = numbers;

});


/* ==========================================
   15. VALIDAÇÃO VISUAL
========================================== */

function clearFieldError(field) {

    if (!field) return;

    field.classList.remove("field-invalid");

    const error = field.parentElement.querySelector(".field-error");

    if (error) {
        error.remove();
    }

}

function showFieldError(field, message) {

    if (!field) return;

    clearFieldError(field);

    field.classList.add("field-invalid");

    const error = document.createElement("span");

    error.className = "field-error";
    error.textContent = message;

    field.insertAdjacentElement("afterend", error);

}


// Remover mensagem quando o usuário corrigir o campo
checkoutForm?.querySelectorAll(
    'input:not([type="radio"])'
).forEach(field => {

    field.addEventListener("input", () => {
        clearFieldError(field);
    });

});



/* ==========================================
   16. FINALIZAR PEDIDO
========================================== */

let pendingFeedback = false;

checkoutForm?.addEventListener("submit", async event => {

    event.preventDefault();

    const cart = getCart();

    if (cart.length === 0) {
        openModal("Seu carrinho está vazio. Escolha alguma delícia antes de continuar!");
        return;
    }

    const name = document.getElementById("customer-name");
    const phone = document.getElementById("customer-phone");
    const cep = document.getElementById("customer-cep");
    const address = document.getElementById("customer-address");
    const neighborhood = document.getElementById("customer-neighborhood");
    const number = document.getElementById("customer-number");

    let valid = true;
    let firstInvalidField = null;

    function validateField(field, condition, message) {
        if (!condition) {
            showFieldError(field, message);
            valid = false;

            if (!firstInvalidField) {
                firstInvalidField = field;
            }
        } else {
            clearFieldError(field);
        }
    }

    // Nome
    validateField(
        name,
        name.value.trim().split(/\s+/).filter(Boolean).length >= 2,
        "Digite seu nome e sobrenome."
    );

    // Telefone
    const phoneDigits = phone.value.replace(/\D/g, "");

    const validPhone =
        /^[1-9]{2}(?:[2-5]\d{7}|9\d{8})$/.test(phoneDigits);

    validateField(
        phone,
        validPhone,
        "Digite um telefone válido com DDD."
    );

    // CEP
    const cepDigits = cep.value.replace(/\D/g, "");

    if (cepDigits.length === 8 && !cepLookupValid) {
        await searchCEP();
    }

    validateField(
        cep,
        cepDigits.length === 8 && cepLookupValid,
        "Consulte um CEP válido antes de continuar."
    );

    // Endereço
    validateField(
        address,
        address.value.trim().length >= 3,
        "Digite um endereço válido."
    );

    // Bairro
    validateField(
        neighborhood,
        neighborhood.value.trim().length >= 2,
        "Digite um bairro válido."
    );

    // Número
    validateField(
        number,
        number.value.trim().length > 0,
        "Preenchimento obrigatório!"
    );

    // Pagamento
    const payment = checkoutForm.querySelector(
        'input[name="payment"]:checked'
    );

    if (!payment) {
        openModal("Selecione uma forma de pagamento.");
        valid = false;
    }

    if (!valid) {
        if (firstInvalidField) {
            firstInvalidField.focus();

            firstInvalidField.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        return;
    }

    // REGISTRAR PEDIDO
    const customer = name.value.trim();
    const { total } = calculateOrder();

    const createdAt = new Date();

    const order = {
        id: "FB-" + Date.now().toString().slice(-6),
        customer: customer,
        phone: phone.value,
        createdAt: createdAt.toISOString(),
        estimateMin: 45,
        estimateMax: 60,
        total: total,
        payment: payment.value,
        items: cart
    };

    // Salvar pedido demonstrativo
    localStorage.setItem(
        "fornoLastOrder",
        JSON.stringify(order)
    );

    // LIMPAR CARRINHO
    saveCart([]);
    updateCartCount();
    renderOrder();

    // Preparar próxima etapa
    pendingFeedback = true;

    openModal(
        `Pedido enviado com sucesso, ${customer}! 🍕 Seu pedido foi registrado e será preparado em breve.`
    );

});


/* ==========================================
   17. ABRIR AVALIAÇÃO APÓS CONFIRMAÇÃO
========================================== */

document.getElementById("modal-ok")?.addEventListener("click", () => {

    if (pendingFeedback) {
        pendingFeedback = false;

        setTimeout(() => {
            showFeedbackModal();
        }, 250);
    }

});

document.getElementById("modal-close")?.addEventListener("click", () => {
    pendingFeedback = false;
});


/* ==========================================
   18. SISTEMA DE AVALIAÇÃO
========================================== */

function showFeedbackModal() {

    const previous = document.getElementById("feedback-modal");

    if (previous) previous.remove();

    const overlay = document.createElement("div");

    overlay.id = "feedback-modal";
    overlay.className = "feedback-overlay";

    overlay.innerHTML = `
        <div class="feedback-box" role="dialog"
             aria-modal="true" aria-labelledby="feedback-title">

            <div class="feedback-icon">✦</div>

            <span class="eyebrow dark">SUA OPINIÃO IMPORTA</span>

            <h2 id="feedback-title">
                Como está sendo sua experiência?
            </h2>

            <p>
                Avalie sua experiência com o Forno & Basilico.
            </p>

            <div class="rating-stars" role="group"
                 aria-label="Avaliação de 1 a 5 estrelas">

                ${[1, 2, 3, 4, 5].map(number => `
                    <button type="button"
                        class="rating-star"
                        data-rating="${number}"
                        aria-label="${number} estrelas">
                        ★
                    </button>
                `).join("")}

            </div>

            <p id="rating-description" class="rating-description">
                Selecione uma nota de 1 a 5.
            </p>

            <div id="suggestion-area" hidden>
                <label for="feedback-suggestion">
                    O que podemos melhorar?
                </label>

                <textarea
                    id="feedback-suggestion"
                    rows="4"
                    placeholder="Conte-nos como podemos melhorar..."
                ></textarea>
            </div>

            <button type="button"
                id="send-feedback"
                class="button button-green"
                disabled>
                Enviar avaliação →
            </button>

        </div>
    `;

    document.body.appendChild(overlay);

    let selectedRating = 0;

    const stars = overlay.querySelectorAll(".rating-star");
    const description = overlay.querySelector("#rating-description");
    const suggestionArea = overlay.querySelector("#suggestion-area");
    const sendButton = overlay.querySelector("#send-feedback");

    const descriptions = {
        1: "Sentimos muito! Queremos melhorar.",
        2: "Obrigado! Vamos trabalhar para melhorar.",
        3: "Agradecemos sua sinceridade!",
        4: "Que bom! Ainda podemos melhorar.",
        5: "Que maravilha! Ficamos muito felizes! ❤️"
    };

    stars.forEach(star => {

        star.addEventListener("click", () => {

            selectedRating = Number(star.dataset.rating);

            stars.forEach(item => {
                const rating = Number(item.dataset.rating);

                item.classList.toggle(
                    "selected",
                    rating <= selectedRating
                );
            });

            description.textContent =
                descriptions[selectedRating];

            // Notas de 1 a 4 mostram a sugestão
            suggestionArea.hidden = selectedRating > 4;

            sendButton.disabled = false;

        });

    });

    sendButton.addEventListener("click", () => {

        if (selectedRating === 0) return;

        const suggestion =
            overlay.querySelector("#feedback-suggestion")?.value.trim() || "";

        const feedback = {
            rating: selectedRating,
            suggestion: selectedRating <= 4 ? suggestion : "",
            sentAt: new Date().toISOString()
        };

        localStorage.setItem(
            "fornoFeedback",
            JSON.stringify(feedback)
        );

        sendButton.disabled = true;
        sendButton.textContent = "Enviado! ✓";

        setTimeout(() => {
            window.location.href = "acompanhar.html";
        }, 500);

    });

}


/* ==========================================
   19. ACOMPANHAMENTO DO PEDIDO
========================================== */

function initTrackingPage() {

    const estimateElement =
        document.getElementById("delivery-estimate");

    const orderTimeElement =
        document.getElementById("order-time");

    if (!estimateElement || !orderTimeElement) return;

    let order;

    try {
        order = JSON.parse(
            localStorage.getItem("fornoLastOrder")
        );
    } catch {
        order = null;
    }

    if (!order || !order.createdAt) {

        estimateElement.textContent = "Indisponível";

        orderTimeElement.textContent =
            "Nenhum pedido recente foi encontrado neste navegador.";

        return;
    }

    const createdAt = new Date(order.createdAt);

    const estimateStart = new Date(
        createdAt.getTime() + order.estimateMin * 60000
    );

    const estimateEnd = new Date(
        createdAt.getTime() + order.estimateMax * 60000
    );

    const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });

    const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });

    estimateElement.textContent =
        `${timeFormatter.format(estimateStart)} – ${timeFormatter.format(estimateEnd)}`;

    orderTimeElement.textContent =
        `Pedido ${order.id} realizado em ${dateTimeFormatter.format(createdAt)}`;

}


/* ==========================================
   20. INICIALIZAÇÃO
========================================== */

updateCartCount();
renderOrder();
initTrackingPage();

console.log("Forno & Basilico carregado com sucesso! 🍕");
