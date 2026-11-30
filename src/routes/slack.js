var express = require("express");
var router = express.Router();
var slackController = require("../controllers/slackController");
//var sessoes = require("../auth/sessions");

//router.use(sessoes.autenticar, sessoes.exigirPerfil("agente"));
router.get('/mensagens', slackController.buscarMensagens);

module.exports = router;
