const API_URL = '/slack/mensagens';

let mensagens = [];
let filtroAtual = 'all';
let requisicaoEmAndamento = false;
let notificacoesDesativadas = false;

async function buscarNotificacoes() {
    if (requisicaoEmAndamento) return;
    requisicaoEmAndamento = true;

    try {
        const token = sessionStorage.getItem('SESSION_TOKEN');
        const statusResponse = await fetch('/usuarios/notificacoes/status', {
            headers: { Authorization: `Bearer ${token || ''}` }
        });
        if (!statusResponse.ok) throw new Error(`Erro HTTP: ${statusResponse.status}`);

        const status = await statusResponse.json();
        notificacoesDesativadas = Number(status.ativo) !== 1;
        if (notificacoesDesativadas) {
            mensagens = [];
            renderizarNotificacoes();
            return;
        }

        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);

        const data = await response.json();
        mensagens = Array.isArray(data.mensagens) ? data.mensagens : [];
        renderizarNotificacoes();
    } catch (error) {
        console.error('Erro ao buscar notificações:', error);
        const notificationList = document.getElementById('notification-list');
        if (notificationList) {
            notificationList.innerHTML = '<div class="empty-state">Não foi possível carregar as notificações.</div>';
        }
    } finally {
        requisicaoEmAndamento = false;
    }
}

function mensagemDoTourbit(mensagem) {
    return Boolean(mensagem.bot_id || mensagem.username === 'Tourbit');
}

function mensagemEhDeHoje(mensagem) {
    const data = new Date(Number(mensagem.ts) * 1000);
    return !Number.isNaN(data.getTime()) && data.toDateString() === new Date().toDateString();
}

function formatarData(timestamp) {
    const data = new Date(Number(timestamp) * 1000);
    if (Number.isNaN(data.getTime())) return '';

    const horario = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const agora = new Date();
    if (data.toDateString() === agora.toDateString()) return `Hoje, ${horario}`;

    const ontem = new Date(agora);
    ontem.setDate(ontem.getDate() - 1);
    if (data.toDateString() === ontem.toDateString()) return `Ontem, ${horario}`;

    return `${data.toLocaleDateString('pt-BR')}, ${horario}`;
}

function criarNotificacao(mensagem) {
    const isTourbit = mensagemDoTourbit(mensagem);
    const article = document.createElement('article');
    article.className = 'notification';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = isTourbit ? 'TW' : 'SL';

    const content = document.createElement('div');
    content.className = 'notification-content';

    const title = document.createElement('p');
    title.className = 'notification-title';
    const sender = document.createElement('strong');
    sender.textContent = isTourbit ? 'Tourbit' : (mensagem.username || 'Slack');
    title.append(sender, document.createTextNode(' enviou uma notificação.'));

    const time = document.createElement('p');
    time.className = 'notification-time';
    time.textContent = formatarData(mensagem.ts);

    const message = document.createElement('div');
    message.className = 'notification-message';
    message.textContent = mensagem.text || 'Mensagem sem conteúdo.';

    content.append(title, time, message);
    article.append(avatar, content);
    return article;
}

function renderizarNotificacoes() {
    const notificationList = document.getElementById('notification-list');
    if (!notificationList) return;

    const count = document.querySelector('.notification-tabs .tab span');
    if (count) count.textContent = String(mensagens.length);

    if (notificacoesDesativadas) {
        notificationList.replaceChildren();
        const aviso = document.createElement('div');
        aviso.className = 'empty-state';
        aviso.textContent = 'Notificações desativadas pela sua agência.';
        notificationList.appendChild(aviso);
        return;
    }

    const filtradas = mensagens.filter(mensagem => {
        if (filtroAtual === 'today') return mensagemEhDeHoje(mensagem);
        return true;
    });

    notificationList.replaceChildren();
    if (!filtradas.length) {
        notificationList.innerHTML = '<div class="empty-state">Nenhuma notificação encontrada.</div>';
        return;
    }

    filtradas.forEach(mensagem => notificationList.appendChild(criarNotificacao(mensagem)));
}

function resetarFiltroNotificacoes() {
    filtroAtual = 'all';
    renderizarNotificacoes();
}

document.addEventListener('click', event => {
    const tab = event.target.closest('.notification-tabs .tab');
    if (!tab) return;

    document.querySelectorAll('.notification-tabs .tab').forEach(item => item.classList.remove('active'));
    tab.classList.add('active');
    filtroAtual = tab.dataset.filter || 'all';
    renderizarNotificacoes();
});

window.buscarNotificacoes = buscarNotificacoes;
window.resetarFiltroNotificacoes = resetarFiltroNotificacoes;

setInterval(() => {
    const panel = document.getElementById('notification-panel');
    if (panel && !panel.hidden) buscarNotificacoes();
}, 60000);
