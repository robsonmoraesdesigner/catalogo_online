// 1. Configuração do Supabase
// As credenciais são públicas e a segurança é garantida pela Row Level Security (RLS) do Supabase.
const SUPABASE_URL = 'https://xlgisycazfxezrrbyhct.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsZ2lzeWNhemZ4ZXpycmJ5aGN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3Mjk5MjEsImV4cCI6MjA3OTMwNTkyMX0.bw0Hxe4pC3Jm3Xr-UkQE49jMxE0IM5-OP916u6xHjEE';

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos do DOM
const bannerContainer = document.querySelector('.banner');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const productGrid = document.querySelector('.product-grid');
const bagItemCount = document.getElementById('bag-item-count');
const bagItemsList = document.getElementById('bag-items');
const totalPriceSpan = document.getElementById('total-price');
const sendWhatsappBtn = document.getElementById('send-whatsapp');
const bagIconContainer = document.getElementById('bag-icon-container');
const shoppingBagAside = document.querySelector('.shopping-bag');
const closeBagButton = document.getElementById('close-bag-button');

// 2. Estado da Aplicação
// Agrupa variáveis relacionadas para melhor organização.
const state = {
    cart: [],
    currentBannerIndex: 0,
    debounceTimer: null,
};

// 3. Funções de Renderização e API

async function fetchAndRenderProducts(searchTerm = '') {
    productGrid.innerHTML = '<p>Carregando produtos...</p>'; // Mensagem de carregamento
    try {
        let query = supabaseClient.from('products').select('*');

        // Se houver um termo de busca, adiciona o filtro
        if (searchTerm) {
            // '.ilike' faz uma busca case-insensitive que contém o termo
            query = query.ilike('name', `%${searchTerm}%`);
        }

        const { data: products, error } = await query;

        if (error) {
            console.error('Erro ao buscar produtos:', error.message);
            productGrid.innerHTML = '<p>Erro ao carregar produtos. Tente novamente mais tarde.</p>';
            return;
        }

        productGrid.innerHTML = ''; // Limpa a mensagem de carregamento
        if (products.length === 0) {
            productGrid.innerHTML = searchTerm
                ? '<p>Nenhum produto encontrado com este termo.</p>'
                : '<p>Nenhum produto encontrado.</p>';
        } else {
            products.forEach(product => {
                const productCard = createProductCard(product);
                productGrid.appendChild(productCard);
            });
        }

    } catch (err) {
        console.error('Erro inesperado:', err);
        productGrid.innerHTML = '<p>Ocorreu um erro inesperado.</p>';
    }
}

function createProductCard(product) {
    const productCard = document.createElement('div');
    productCard.classList.add('product-card');
    productCard.innerHTML = `
        <img src="${product.image_url || 'https://via.placeholder.com/300x200?text=Sem+Imagem'}" alt="${product.name}">
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="description">${product.description || ''}</p>
            <p class="price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
        </div>
        <button class="add-to-bag">Adicionar à Sacola</button>
    `;

    // Adiciona o listener diretamente no botão criado
    const addButton = productCard.querySelector('.add-to-bag');
    addButton.addEventListener('click', () => handleAddToBag(product));

    return productCard;
}

async function fetchAndRenderBanners() {
    try {
        const { data: banners, error } = await supabaseClient
            .from('banners')
            .select('*')
            .order('display_order', { ascending: true }); // Ordena pela coluna de ordem

        if (error) {
            console.error('Erro ao buscar banners:', error.message);
            bannerContainer.innerHTML = '<p>Erro ao carregar banner.</p>';
            return;
        }

        if (banners && banners.length > 0) {
            bannerContainer.innerHTML = ''; // Limpa o container
            banners.forEach((banner, index) => {
                const img = document.createElement('img');
                img.src = banner.image_url;
                img.alt = banner.alt_text || 'Banner da loja';
                if (index === 0) {
                    img.classList.add('active'); // Ativa o primeiro banner
                }
                bannerContainer.appendChild(img);
            });

            // Inicia o slideshow se houver mais de um banner
            if (banners.length > 1) {
                setInterval(rotateBanners, 4000); // Troca de banner a cada 4 segundos
            }
        }
    } catch (err) {
        console.error('Erro inesperado ao carregar banners:', err);
    }
}

function rotateBanners() {
    const bannerImages = bannerContainer.querySelectorAll('img');
    if (bannerImages.length === 0) return;

    bannerImages[state.currentBannerIndex].classList.remove('active');
    state.currentBannerIndex = (state.currentBannerIndex + 1) % bannerImages.length;
    bannerImages[state.currentBannerIndex].classList.add('active');
}

// 4. Lógica do Carrinho (Sacola)

function handleAddToBag(product) {
    const existingItem = state.cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        state.cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    renderBag();
}

function handleRemoveFromBag(productId) {
    // CORREÇÃO: Converte o productId de texto (string) para número antes de filtrar.
    const idToRemove = Number(productId);
    state.cart = state.cart.filter(item => item.id !== idToRemove);
    renderBag();
}

function renderBag() {
    const totalItems = state.cart.reduce((total, item) => total + item.quantity, 0);
    bagItemCount.textContent = totalItems;

    bagItemsList.innerHTML = '';

    if (state.cart.length === 0) {
        bagItemsList.innerHTML = '<p class="bag-empty-message">Sua sacola está vazia.</p>';
    } else {
        state.cart.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.name} (x${item.quantity})</span>
                <span>
                    R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    <button class="remove-item" data-id="${item.id}" aria-label="Remover ${item.name}">&times;</button>
                </span>
            `;
            bagItemsList.appendChild(li);
        });
    }

    let total = 0;
    total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPriceSpan.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// 5. Lógica de UI e Event Listeners

function handleSearch() {
    clearTimeout(state.debounceTimer);
    state.debounceTimer = setTimeout(() => {
        const searchTerm = searchInput.value.trim();
        fetchAndRenderProducts(searchTerm);
    }, 500);
}

function handleBagClick(event) {
    if (event.target.classList.contains('remove-item')) {
        const productId = event.target.dataset.id;
        handleRemoveFromBag(productId);
    }
}

bagIconContainer.addEventListener('click', (event) => {
    event.stopPropagation(); // Impede que o clique se propague para o document
    shoppingBagAside.classList.add('open');
});

closeBagButton.addEventListener('click', () => {
    shoppingBagAside.classList.remove('open');
});

// Fecha a sacola se clicar fora dela
document.addEventListener('click', (event) => {
    // Verifica se a sacola está aberta e se o clique não foi dentro dela
    if (shoppingBagAside.classList.contains('open') && !shoppingBagAside.contains(event.target) && !bagIconContainer.contains(event.target)) {
        shoppingBagAside.classList.remove('open');
    }
});

// Lógica para enviar pedido via WhatsApp (exemplo básico)
sendWhatsappBtn.addEventListener('click', () => {
    if (state.cart.length === 0) {
        alert("Sua sacola está vazia!");
        return;
    }
    let message = "Olá! Gostaria de fazer um pedido:\n\n";
    state.cart.forEach(item => {
        message += `- ${item.name} (x${item.quantity}) - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
    });
    const totalValue = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    message += `\nTotal: R$ ${totalValue.toFixed(2).replace('.', ',')}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
});

// Função de inicialização
function init() {
    document.addEventListener('DOMContentLoaded', () => {
        fetchAndRenderProducts();
        fetchAndRenderBanners();
        renderBag(); // Renderiza a sacola vazia inicialmente
    });

    searchInput.addEventListener('keyup', handleSearch);
    searchButton.addEventListener('click', () => fetchAndRenderProducts(searchInput.value.trim()));
    bagItemsList.addEventListener('click', handleBagClick);
}

init();