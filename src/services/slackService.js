
const SLACK_API_URL = 'https://slack.com/api';

async function buscarMensagens() {
    const token = process.env.SLACK_TOKEN;
    const channelId = process.env.SLACK_CHANNEL_ID;

    if (!token || !channelId) {
        throw new Error('Token ou ID do canal do Slack não configurado.');
    }

    const response = await fetch(
        `${SLACK_API_URL}/conversations.history?channel=${channelId}&limit=100`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Erro HTTP ao consultar Slack: ${response.status}`);
    }

    const data = await response.json();

    if (!data.ok) {
        throw new Error(`Erro da API Slack: ${data.error}`);
    }

    return {
        mensagens: data.messages,
        temMaisMensagens: data.has_more,
        proximaPagina: data.response_metadata?.next_cursor || null
    };
}

module.exports = {
    buscarMensagens
};
