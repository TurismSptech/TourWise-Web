const slackService = require('../services/slackService');

async function buscarMensagens(req, res) {
    try {
        const mensagens = await slackService.buscarMensagens();

        return res.status(200).json(mensagens);
    } catch (error) {
        return res.status(500).json({
            mensagem: 'Erro ao buscar mensagens do Slack'
        });
    }
}

module.exports = {
    buscarMensagens
};