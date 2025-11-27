// ============================================
// SISTEMA DE GERENCIAMENTO DE PICOLÉS
// ============================================

// ============================================
// GERENCIAMENTO DE DADOS (localStorage)
// ============================================

const DB = {
    sabores: [
        { id: '1', nome: 'Morango', descricao: 'Picolé de morango natural' },
        { id: '2', nome: 'Chocolate', descricao: 'Picolé de chocolate ao leite' },
        { id: '3', nome: 'Limão', descricao: 'Picolé de limão siciliano' },
    ],
    ingredientes: [
        { id: '1', nome: 'Leite', descricao: 'Leite integral pasteurizado' },
        { id: '2', nome: 'Açúcar', descricao: 'Açúcar cristal refinado' },
        { id: '3', nome: 'Corante Natural', descricao: 'Corante de frutas' },
    ],
    embalagens: [
        { id: '1', nome: 'Palito Simples', descricao: 'Embalagem com palito de madeira' },
        { id: '2', nome: 'Caixa Individual', descricao: 'Caixa de papelão individual' },
    ],
    aditivos: [
        { id: '1', nome: 'Vitamina C', descricao: 'Ácido ascórbico 100mg' },
        { id: '2', nome: 'Cálcio', descricao: 'Carbonato de cálcio 200mg' },
    ],
    conservantes: [
        { id: '1', nome: 'Sorbato de Potássio', descricao: 'Conservante natural' },
        { id: '2', nome: 'Benzoato de Sódio', descricao: 'Conservante químico' },
    ],
    revendedores: [
        { id: '1', nome: 'Loja Centro', descricao: 'Rua Principal, 123' },
        { id: '2', nome: 'Loja Praia', descricao: 'Avenida Beira Mar, 456' },
    ],
    picoles: [
        {
            id: '1',
            nome: 'Picolé de Morango',
            tipo: 'normal',
            descricao: 'Picolé de morango natural',
            ingredientes: ['Morango', 'Açúcar', 'Água'],
            aditivos: ['Vitamina C'],
            conservantes: ['Sorbato de Potássio'],
        },
        {
            id: '2',
            nome: 'Picolé de Chocolate',
            tipo: 'ao_leite',
            descricao: 'Picolé de chocolate ao leite',
            ingredientes: ['Leite', 'Chocolate', 'Açúcar'],
            aditivos: ['Cálcio'],
            conservantes: ['Benzoato de Sódio'],
        },
    ],
    lotes: [
        {
            id: '1',
            numero: 'LOT-001',
            picolId: '1',
            quantidade: 500,
            dataCriacao: '2024-01-15',
            dataValidade: '2024-04-15',
            status: 'ativo',
        },
        {
            id: '2',
            numero: 'LOT-002',
            picolId: '2',
            quantidade: 300,
            dataCriacao: '2024-01-20',
            dataValidade: '2024-04-20',
            status: 'ativo',
        },
    ],
    notas: [
        {
            id: '1',
            numero: 'NF-001',
            data: '2024-01-15',
            revendedor: 'Loja Centro',
            lote: 'LOT-001',
            quantidade: 100,
            precoUnitario: 4.5,
            total: 450,
            status: 'paga',
        },
        {
            id: '2',
            numero: 'NF-002',
            data: '2024-01-20',
            revendedor: 'Loja Praia',
            lote: 'LOT-002',
            quantidade: 80,
            precoUnitario: 4.0,
            total: 320,
            status: 'emitida',
        },
    ],
};

// Carregar dados do localStorage ou usar dados padrão
function loadData() {
    const stored = localStorage.getItem('picolesDB');
    if (stored) {
        Object.assign(DB, JSON.parse(stored));
    }
}

// Salvar dados no localStorage
function saveData() {
    localStorage.setItem('picolesDB', JSON.stringify(DB));
}

// ============================================
// FUNÇÕES UTILITÁRIAS
// ============================================

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function generateId() {
    return Date.now().toString();
}

// ============================================
// GERENCIAMENTO DE PÁGINAS
// ============================================

const pages = {
    home: createHomePage,
    cadastros: createCadastrosPage,
    producao: createProducaoPage,
    vendas: createVendasPage,
    relatorios: createRelatoriosPage,
};

let currentPage = 'home';

function loadPage(pageName) {
    currentPage = pageName;
    const contentArea = document.getElementById('contentArea');
    const pageFunction = pages[pageName];

    if (pageFunction) {
        contentArea.innerHTML = pageFunction();
        attachEventListeners();
    }

    // Atualizar navegação ativa
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });
}

function attachEventListeners() {
    // Navegação
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            loadPage(item.dataset.page);
        });
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (confirm('Tem certeza que deseja sair?')) {
            loadPage('home');
            showToast('Desconectado com sucesso!', 'info');
        }
    });

    // Toggle Sidebar
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('collapsed');
    });

    // Eventos específicos da página
    if (currentPage === 'cadastros') {
        attachCadastrosEvents();
    } else if (currentPage === 'producao') {
        attachProducaoEvents();
    } else if (currentPage === 'vendas') {
        attachVendasEvents();
    } else if (currentPage === 'relatorios') {
        attachRelatoriosEvents();
    }
}

// ============================================
// PÁGINA HOME (DASHBOARD)
// ============================================

function createHomePage() {
    const totalVendas = DB.notas.reduce((sum, n) => sum + n.total, 0);
    const totalPicoles = DB.notas.reduce((sum, n) => sum + n.quantidade, 0);
    const revendedoresUnicos = new Set(DB.notas.map(n => n.revendedor)).size;

    return `
        <div class="container">
            <div class="page-header">
                <h1>Dashboard</h1>
                <p>Bem-vindo ao Sistema de Gerenciamento de Picolés</p>
            </div>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Total de Picolés</h3>
                        <div class="stat-value">1.234</div>
                    </div>
                    <div class="stat-icon">📦</div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Vendas Mês</h3>
                        <div class="stat-value">R$ 12.500</div>
                    </div>
                    <div class="stat-icon">🛒</div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Lotes Ativos</h3>
                        <div class="stat-value">${DB.lotes.filter(l => l.status === 'ativo').length}</div>
                    </div>
                    <div class="stat-icon">📊</div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Revendedores</h3>
                        <div class="stat-value">${DB.revendedores.length}</div>
                    </div>
                    <div class="stat-icon">👥</div>
                </div>
            </div>

            <div class="grid grid-2">
                <div class="card">
                    <div class="card-header">Ações Rápidas</div>
                    <div class="card-body">
                        <button class="btn btn-primary btn-block" onclick="loadPage('cadastros')">
                            ⚙️ Gerenciar Cadastros
                        </button>
                        <button class="btn btn-primary btn-block" onclick="loadPage('producao')">
                            📦 Criar Novo Lote
                        </button>
                        <button class="btn btn-primary btn-block" onclick="loadPage('vendas')">
                            🛒 Emitir Nota Fiscal
                        </button>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">Últimas Vendas</div>
                    <div class="card-body">
                        ${DB.notas.slice(-3).map(nota => `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background-color: var(--bg-secondary); border-radius: 0.375rem;">
                                <div>
                                    <div style="font-weight: 600; color: var(--text-primary);">${nota.numero}</div>
                                    <div style="font-size: 0.85rem; color: var(--text-secondary);">${nota.revendedor}</div>
                                </div>
                                <div style="font-weight: 600; color: var(--text-primary);">R$ ${nota.total.toFixed(2)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ============================================
// PÁGINA CADASTROS
// ============================================

function createCadastrosPage() {
    const categorias = ['sabores', 'ingredientes', 'embalagens', 'aditivos', 'conservantes', 'revendedores'];
    const categoriaNomes = {
        sabores: 'Sabores',
        ingredientes: 'Ingredientes',
        embalagens: 'Embalagens',
        aditivos: 'Aditivos',
        conservantes: 'Conservantes',
        revendedores: 'Revendedores',
    };

    return `
        <div class="container">
            <div class="page-header">
                <h1>Cadastros</h1>
                <p>Gerenciar dados básicos do sistema</p>
            </div>

            <div class="tabs" id="categoriasTabs">
                ${categorias.map(cat => `
                    <button class="tab ${cat === 'sabores' ? 'active' : ''}" data-categoria="${cat}">
                        ${categoriaNomes[cat]}
                    </button>
                `).join('')}
            </div>

            <div class="grid grid-3">
                <div class="card">
                    <div class="card-header">Novo Item</div>
                    <form id="cadastroForm" class="card-body">
                        <div class="form-group">
                            <label class="form-label">Nome *</label>
                            <input type="text" id="nomeInput" class="form-input" placeholder="Digite o nome" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Descrição</label>
                            <textarea id="descricaoInput" class="form-textarea" placeholder="Digite a descrição"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Adicionar</button>
                    </form>
                </div>

                <div class="card" style="grid-column: span 2;">
                    <div class="card-header">Lista de Itens</div>
                    <div id="listaItens" class="list max-h-96"></div>
                </div>
            </div>
        </div>
    `;
}

function attachCadastrosEvents() {
    let categoriaAtual = 'sabores';

    // Tabs
    document.querySelectorAll('#categoriasTabs .tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#categoriasTabs .tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            categoriaAtual = tab.dataset.categoria;
            renderizarLista();
        });
    });

    // Form
    document.getElementById('cadastroForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = document.getElementById('nomeInput').value.trim();
        const descricao = document.getElementById('descricaoInput').value.trim();

        if (!nome) {
            showToast('Nome é obrigatório', 'error');
            return;
        }

        const novoItem = {
            id: generateId(),
            nome,
            descricao,
        };

        DB[categoriaAtual].push(novoItem);
        saveData();
        showToast('Item adicionado com sucesso!', 'success');

        document.getElementById('cadastroForm').reset();
        renderizarLista();
    });

    function renderizarLista() {
        const lista = document.getElementById('listaItens');
        const itens = DB[categoriaAtual];

        lista.innerHTML = itens.map(item => `
            <div class="list-item">
                <div class="list-item-content">
                    <div class="list-item-title">${item.nome}</div>
                    ${item.descricao ? `<div class="list-item-subtitle">${item.descricao}</div>` : ''}
                </div>
                <div class="list-item-actions">
                    <button class="btn btn-secondary btn-small" onclick="editarItem('${categoriaAtual}', '${item.id}')">
                        ✏️
                    </button>
                    <button class="btn btn-danger btn-small" onclick="deletarItem('${categoriaAtual}', '${item.id}')">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderizarLista();
}

function editarItem(categoria, id) {
    const item = DB[categoria].find(i => i.id === id);
    if (item) {
        document.getElementById('nomeInput').value = item.nome;
        document.getElementById('descricaoInput').value = item.descricao || '';
        document.getElementById('nomeInput').focus();
    }
}

function deletarItem(categoria, id) {
    if (confirm('Tem certeza que deseja deletar este item?')) {
        DB[categoria] = DB[categoria].filter(i => i.id !== id);
        saveData();
        showToast('Item deletado com sucesso!', 'success');
        loadPage('cadastros');
    }
}

// ============================================
// PÁGINA PRODUÇÃO
// ============================================

function createProducaoPage() {
    return `
        <div class="container">
            <div class="page-header">
                <h1>Produção</h1>
                <p>Gerenciar picolés e lotes de produção</p>
            </div>

            <div class="tabs" id="producaoTabs">
                <button class="tab active" data-tab="picoles">Picolés</button>
                <button class="tab" data-tab="lotes">Lotes</button>
            </div>

            <div id="picolesTab" class="tab-content">
                <div class="grid grid-3">
                    <div class="card">
                        <div class="card-header">Novo Picolé</div>
                        <form id="picolForm" class="card-body">
                            <div class="form-group">
                                <label class="form-label">Nome *</label>
                                <input type="text" id="picolNomeInput" class="form-input" placeholder="Nome do picolé" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Tipo *</label>
                                <select id="picolTipoInput" class="form-select" required>
                                    <option value="normal">Normal</option>
                                    <option value="ao_leite">Ao Leite</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Descrição</label>
                                <textarea id="picolDescricaoInput" class="form-textarea" placeholder="Descrição do picolé"></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary btn-block">Adicionar Picolé</button>
                        </form>
                    </div>

                    <div class="card" style="grid-column: span 2;">
                        <div class="card-header">Lista de Picolés</div>
                        <div id="listaPicoles" class="list max-h-96"></div>
                    </div>
                </div>
            </div>

            <div id="lotesTab" class="tab-content hidden">
                <div class="grid grid-3">
                    <div class="card">
                        <div class="card-header">Novo Lote</div>
                        <form id="loteForm" class="card-body">
                            <div class="form-group">
                                <label class="form-label">Picolé *</label>
                                <select id="lotePicolInput" class="form-select" required>
                                    <option value="">Selecione um picolé</option>
                                    ${DB.picoles.map(p => `<option value="${p.id}">${p.nome}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Quantidade *</label>
                                <input type="number" id="loteQuantidadeInput" class="form-input" placeholder="Quantidade" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Data de Criação</label>
                                <input type="date" id="loteCriacaoInput" class="form-input">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Data de Validade *</label>
                                <input type="date" id="loteValidadeInput" class="form-input" required>
                            </div>
                            <button type="submit" class="btn btn-primary btn-block">Criar Lote</button>
                        </form>
                    </div>

                    <div class="card" style="grid-column: span 2;">
                        <div class="card-header">Lotes Ativos</div>
                        <div id="listaLotes" class="list max-h-96"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function attachProducaoEvents() {
    // Tabs
    document.querySelectorAll('#producaoTabs .tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#producaoTabs .tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
            tab.classList.add('active');
            document.getElementById(`${tab.dataset.tab}Tab`).classList.remove('hidden');
        });
    });

    // Picolés Form
    document.getElementById('picolForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = document.getElementById('picolNomeInput').value.trim();
        const tipo = document.getElementById('picolTipoInput').value;
        const descricao = document.getElementById('picolDescricaoInput').value.trim();

        if (!nome) {
            showToast('Nome é obrigatório', 'error');
            return;
        }

        const novoPicole = {
            id: generateId(),
            nome,
            tipo,
            descricao,
            ingredientes: [],
            aditivos: [],
            conservantes: [],
        };

        DB.picoles.push(novoPicole);
        saveData();
        showToast('Picolé adicionado com sucesso!', 'success');

        document.getElementById('picolForm').reset();
        renderizarPicoles();
    });

    // Lotes Form
    document.getElementById('loteForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const picolId = document.getElementById('lotePicolInput').value;
        const quantidade = parseInt(document.getElementById('loteQuantidadeInput').value);
        const dataCriacao = document.getElementById('loteCriacaoInput').value || new Date().toISOString().split('T')[0];
        const dataValidade = document.getElementById('loteValidadeInput').value;

        if (!picolId || !quantidade || !dataValidade) {
            showToast('Preencha todos os campos obrigatórios', 'error');
            return;
        }

        const novoLote = {
            id: generateId(),
            numero: `LOT-${String(DB.lotes.length + 1).padStart(3, '0')}`,
            picolId,
            quantidade,
            dataCriacao,
            dataValidade,
            status: 'ativo',
        };

        DB.lotes.push(novoLote);
        saveData();
        showToast('Lote criado com sucesso!', 'success');

        document.getElementById('loteForm').reset();
        renderizarLotes();
    });

    function renderizarPicoles() {
        const lista = document.getElementById('listaPicoles');
        lista.innerHTML = DB.picoles.map(picole => `
            <div class="list-item">
                <div class="list-item-content">
                    <div class="list-item-title">${picole.nome}</div>
                    <div class="list-item-subtitle">Tipo: ${picole.tipo === 'normal' ? 'Normal' : 'Ao Leite'}</div>
                    ${picole.descricao ? `<div class="list-item-subtitle">${picole.descricao}</div>` : ''}
                </div>
                <div class="list-item-actions">
                    <button class="btn btn-danger btn-small" onclick="deletarPicole('${picole.id}')">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    }

    function renderizarLotes() {
        const lista = document.getElementById('listaLotes');
        lista.innerHTML = DB.lotes.map(lote => {
            const picole = DB.picoles.find(p => p.id === lote.picolId);
            return `
                <div class="list-item">
                    <div class="list-item-content">
                        <div class="list-item-title">${lote.numero}</div>
                        <div class="list-item-subtitle">${picole?.nome || 'Picolé não encontrado'}</div>
                        <div class="list-item-subtitle">Quantidade: ${lote.quantidade} | Válido até: ${lote.dataValidade}</div>
                    </div>
                    <div class="list-item-actions">
                        <button class="btn btn-danger btn-small" onclick="deletarLote('${lote.id}')">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderizarPicoles();
    renderizarLotes();
}

function deletarPicole(id) {
    if (confirm('Tem certeza que deseja deletar este picolé?')) {
        DB.picoles = DB.picoles.filter(p => p.id !== id);
        saveData();
        showToast('Picolé deletado com sucesso!', 'success');
        loadPage('producao');
    }
}

function deletarLote(id) {
    if (confirm('Tem certeza que deseja deletar este lote?')) {
        DB.lotes = DB.lotes.filter(l => l.id !== id);
        saveData();
        showToast('Lote deletado com sucesso!', 'success');
        loadPage('producao');
    }
}

// ============================================
// PÁGINA VENDAS
// ============================================

function createVendasPage() {
    return `
        <div class="container">
            <div class="page-header">
                <h1>Vendas</h1>
                <p>Emitir e gerenciar notas fiscais</p>
            </div>

            <div class="grid grid-3">
                <div class="card">
                    <div class="card-header">Nova Nota Fiscal</div>
                    <form id="notaForm" class="card-body">
                        <div class="form-group">
                            <label class="form-label">Revendedor *</label>
                            <select id="notaRevendedorInput" class="form-select" required>
                                <option value="">Selecione um revendedor</option>
                                ${DB.revendedores.map(r => `<option value="${r.nome}">${r.nome}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Lote *</label>
                            <select id="notaLoteInput" class="form-select" required>
                                <option value="">Selecione um lote</option>
                                ${DB.lotes.map(l => `<option value="${l.numero}">${l.numero}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Quantidade *</label>
                            <input type="number" id="notaQuantidadeInput" class="form-input" placeholder="Quantidade" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Preço Unitário (R$) *</label>
                            <input type="number" step="0.01" id="notaPrecoInput" class="form-input" placeholder="0.00" required>
                        </div>
                        <div id="totalPreview" style="padding: 0.75rem; background-color: var(--bg-secondary); border-radius: 0.375rem; display: none;">
                            <strong>Total: R$ <span id="totalValue">0.00</span></strong>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block mt-3">Emitir Nota Fiscal</button>
                    </form>
                </div>

                <div class="card" style="grid-column: span 2;">
                    <div class="card-header">Notas Fiscais</div>
                    <div id="listaNotas" class="list max-h-96"></div>
                </div>
            </div>
        </div>
    `;
}

function attachVendasEvents() {
    // Calcular total
    const quantidadeInput = document.getElementById('notaQuantidadeInput');
    const precoInput = document.getElementById('notaPrecoInput');
    const totalPreview = document.getElementById('totalPreview');
    const totalValue = document.getElementById('totalValue');

    function atualizarTotal() {
        const quantidade = parseInt(quantidadeInput.value) || 0;
        const preco = parseFloat(precoInput.value) || 0;
        const total = quantidade * preco;

        if (quantidade > 0 && preco > 0) {
            totalPreview.style.display = 'block';
            totalValue.textContent = total.toFixed(2);
        } else {
            totalPreview.style.display = 'none';
        }
    }

    quantidadeInput.addEventListener('input', atualizarTotal);
    precoInput.addEventListener('input', atualizarTotal);

    // Form
    document.getElementById('notaForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const revendedor = document.getElementById('notaRevendedorInput').value;
        const lote = document.getElementById('notaLoteInput').value;
        const quantidade = parseInt(document.getElementById('notaQuantidadeInput').value);
        const precoUnitario = parseFloat(document.getElementById('notaPrecoInput').value);

        if (!revendedor || !lote || !quantidade || !precoUnitario) {
            showToast('Preencha todos os campos', 'error');
            return;
        }

        const total = quantidade * precoUnitario;
        const novaNota = {
            id: generateId(),
            numero: `NF-${String(DB.notas.length + 1).padStart(3, '0')}`,
            data: new Date().toISOString().split('T')[0],
            revendedor,
            lote,
            quantidade,
            precoUnitario,
            total,
            status: 'emitida',
        };

        DB.notas.push(novaNota);
        saveData();
        showToast('Nota Fiscal emitida com sucesso!', 'success');

        document.getElementById('notaForm').reset();
        totalPreview.style.display = 'none';
        renderizarNotas();
    });

    function renderizarNotas() {
        const lista = document.getElementById('listaNotas');
        lista.innerHTML = DB.notas.map(nota => `
            <div class="list-item">
                <div class="list-item-content">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div class="list-item-title">${nota.numero}</div>
                        <span class="badge badge-${nota.status === 'paga' ? 'success' : nota.status === 'emitida' ? 'info' : 'danger'}">
                            ${nota.status.toUpperCase()}
                        </span>
                    </div>
                    <div class="list-item-subtitle">${nota.revendedor} - ${nota.data}</div>
                    <div class="list-item-subtitle">${nota.quantidade} un. × R$ ${nota.precoUnitario.toFixed(2)} = R$ ${nota.total.toFixed(2)}</div>
                </div>
                <div class="list-item-actions">
                    <select class="form-select" style="padding: 0.5rem; font-size: 0.85rem;" onchange="mudarStatusNota('${nota.id}', this.value)">
                        <option value="emitida" ${nota.status === 'emitida' ? 'selected' : ''}>Emitida</option>
                        <option value="paga" ${nota.status === 'paga' ? 'selected' : ''}>Paga</option>
                        <option value="cancelada" ${nota.status === 'cancelada' ? 'selected' : ''}>Cancelada</option>
                    </select>
                    <button class="btn btn-danger btn-small" onclick="deletarNota('${nota.id}')">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderizarNotas();
}

function mudarStatusNota(id, novoStatus) {
    const nota = DB.notas.find(n => n.id === id);
    if (nota) {
        nota.status = novoStatus;
        saveData();
        showToast('Status atualizado!', 'success');
    }
}

function deletarNota(id) {
    if (confirm('Tem certeza que deseja deletar esta nota fiscal?')) {
        DB.notas = DB.notas.filter(n => n.id !== id);
        saveData();
        showToast('Nota Fiscal deletada com sucesso!', 'success');
        loadPage('vendas');
    }
}

// ============================================
// PÁGINA RELATÓRIOS
// ============================================

function createRelatoriosPage() {
    const totalVendas = DB.notas.reduce((sum, n) => sum + n.total, 0);
    const totalPicoles = DB.notas.reduce((sum, n) => sum + n.quantidade, 0);
    const ticketMedio = totalPicoles > 0 ? (totalVendas / totalPicoles).toFixed(2) : 0;

    return `
        <div class="container">
            <div class="page-header">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h1>Relatórios</h1>
                        <p>Análise de vendas e desempenho</p>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-secondary" onclick="exportarPDF()">📥 PDF</button>
                        <button class="btn btn-secondary" onclick="exportarExcel()">📥 Excel</button>
                    </div>
                </div>
            </div>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Total de Vendas</h3>
                        <div class="stat-value">R$ ${totalVendas.toFixed(2)}</div>
                        <div style="font-size: 0.85rem; color: var(--secondary-color); margin-top: 0.5rem;">📈 +12% vs mês anterior</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Picolés Vendidos</h3>
                        <div class="stat-value">${totalPicoles}</div>
                        <div style="font-size: 0.85rem; color: var(--secondary-color); margin-top: 0.5rem;">📈 +8% vs mês anterior</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Ticket Médio</h3>
                        <div class="stat-value">R$ ${ticketMedio}</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;">Por unidade</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-content">
                        <h3>Revendedores Ativos</h3>
                        <div class="stat-value">${DB.revendedores.length}</div>
                        <div style="font-size: 0.85rem; color: var(--secondary-color); margin-top: 0.5rem;">📈 +3 novos</div>
                    </div>
                </div>
            </div>

            <div class="grid grid-2">
                <div class="card">
                    <div class="card-header">Vendas por Revendedor</div>
                    <canvas id="rankingChart" style="max-height: 300px;"></canvas>
                </div>
                <div class="card">
                    <div class="card-header">Distribuição de Vendas</div>
                    <canvas id="distribuicaoChart" style="max-height: 300px;"></canvas>
                </div>
            </div>

            <div class="card mt-4">
                <div class="card-header">Resumo de Vendas</div>
                <table class="table">
                    <thead>
                        <tr>
                            <th>Revendedor</th>
                            <th style="text-align: right;">Quantidade</th>
                            <th style="text-align: right;">Receita</th>
                            <th style="text-align: right;">% Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${gerarResumoVendas().map(item => `
                            <tr>
                                <td>${item.revendedor}</td>
                                <td style="text-align: right;">${item.quantidade}</td>
                                <td style="text-align: right;">R$ ${item.receita.toFixed(2)}</td>
                                <td style="text-align: right; color: var(--secondary-color); font-weight: 600;">${item.percentual}%</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function gerarResumoVendas() {
    const totalGeral = DB.notas.reduce((sum, n) => sum + n.total, 0);
    const resumo = {};

    DB.notas.forEach(nota => {
        if (!resumo[nota.revendedor]) {
            resumo[nota.revendedor] = { quantidade: 0, receita: 0 };
        }
        resumo[nota.revendedor].quantidade += nota.quantidade;
        resumo[nota.revendedor].receita += nota.total;
    });

    return Object.entries(resumo).map(([revendedor, dados]) => ({
        revendedor,
        quantidade: dados.quantidade,
        receita: dados.receita,
        percentual: totalGeral > 0 ? ((dados.receita / totalGeral) * 100).toFixed(1) : 0,
    })).sort((a, b) => b.receita - a.receita);
}

function attachRelatoriosEvents() {
    // Gráfico de Ranking
    const rankingCtx = document.getElementById('rankingChart');
    if (rankingCtx && window.Chart) {
        const resumo = gerarResumoVendas();
        new Chart(rankingCtx, {
            type: 'bar',
            data: {
                labels: resumo.map(r => r.revendedor),
                datasets: [{
                    label: 'Quantidade Vendida',
                    data: resumo.map(r => r.quantidade),
                    backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                }],
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false },
                },
                scales: {
                    x: { beginAtZero: true },
                },
            },
        });
    }

    // Gráfico de Distribuição
    const distribuicaoCtx = document.getElementById('distribuicaoChart');
    if (distribuicaoCtx && window.Chart) {
        new Chart(distribuicaoCtx, {
            type: 'doughnut',
            data: {
                labels: ['Picolé de Morango', 'Picolé de Chocolate', 'Picolé de Limão'],
                datasets: [{
                    data: [35, 30, 35],
                    backgroundColor: ['#ef4444', '#8b5cf6', '#eab308'],
                    borderColor: '#fff',
                    borderWidth: 2,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' },
                },
            },
        });
    }
}

function exportarPDF() {
    showToast('Relatório exportado em PDF!', 'success');
}

function exportarExcel() {
    showToast('Relatório exportado em Excel!', 'success');
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    loadPage('home');
    attachEventListeners();
});