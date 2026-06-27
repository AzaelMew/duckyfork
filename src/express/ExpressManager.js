const express = require('express')
const config = require("../../config.json");
const Logger = require(".././Logger.js");
const { makeid } = require("../contracts/util/makeid.js");
const { isAuthorized, redactUrlSecrets } = require("./auth.js");
const { missing, validateRequestBody } = require("./requestValidation.js");

class ExpressManager {
  constructor(app) {
    this.app = app
    this.express = express()
    this.router = express.Router()
  }

  initialize() {

    this.router.post('/kick', this.kick.bind(this))
    this.router.post('/mute', this.mute.bind(this))
    this.router.post('/unmute', this.unMute.bind(this))
    this.router.post('/promote', this.promote.bind(this))
    this.router.post('/demote', this.demote.bind(this))
    this.router.post('/override', this.override.bind(this))
    this.router.post('/invite', this.invite.bind(this))
    this.router.post('/setrank', this.setRank.bind(this))
    this.router.post('/patchnotes', this.patchnotes.bind(this))
    this.router.post('/mutechat', this.mutechat.bind(this))
    this.router.post('/message', this.message.bind(this))
    this.router.post('/command', this.command.bind(this))

    this.express.use(express.json(), express.urlencoded({ extended: false }), this.authenticate.bind(this), this.validateBody.bind(this))
    this.express.use('/api', this.router)
    this.express.set('json spaces', 2)

    this.express.listen(config.web.port, () => {
      Logger.webMessage(`API online and is running on http://localhost:${config.web.port}/api/`)
    })
  }

  authenticate(request, response, next) {
    try {
      Logger.webMessage(`Incoming request from ${request.ip} to ${redactUrlSecrets(request.originalUrl)}`)

      if (!isAuthorized(request.headers, config.web.token)) {
        return response.status(401).json({
          success: false,
          reason: 'Invalid or Missing Authentication'
        })
      }

      next()
    } catch (error) {
      this.app.log.error(error)

      return response.status(500).json({
        success: false,
        reason: 'An internal server error occurred'
      })
    }
  }

  validateBody(request, response, next) {
    try {
      const result = validateRequestBody({
        path: request.path,
        body: request.body,
        allowRawCommands: config.web.allowRawCommands,
      })

      if (!result.valid) {
        return response.status(result.status).json(result.body)
      }

      next()
    } catch (error) {
      this.app.log.error(error)

      return response.status(500).json({
        success: false,
        reason: 'An internal server error occurred'
      })
    }
  }

  missing(array, object) {
    return missing(array, object)
  }

  minecraftAvailable() {
    return Boolean(this.app.minecraft.bot?.player)
  }

  ok(response) {
    return response.status(200).json({
      success: true
    })
  }

  minecraftUnavailable(response) {
    return response.status(409).json({
      success: false,
      reason: 'Minecraft client is unavailable at this time'
    })
  }

  internalError(response, reason = 'An internal server error occurred') {
    return response.status(500).json({
      success: false,
      reason
    })
  }

  sendMinecraftChat(response, message) {
    if (!this.minecraftAvailable()) {
      return this.minecraftUnavailable(response)
    }

    this.app.minecraft.bot.chat(message)
    return this.ok(response)
  }

  kick(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild kick ${request.body.username} ${request.body.reason ? request.body.reason : 'No reason specified'}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  mute(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild mute ${request.body.username}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  unMute(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild unmute ${request.body.username}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  promote(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild promote ${request.body.username}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }
  demote(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild demote ${request.body.username}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  override(request, response) {
    try {
      return this.sendMinecraftChat(response, request.body.message)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  patchnotes(request, response) {
    try {
      return this.sendMinecraftChat(response, `/gc NEW PATCHNOTES! ${request.body.url}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  mutechat(request, response) {
    try {
      if (this.app.minecraft.bot?.player) {
        this.app.minecraft.bot.chat(`/gc ${request.body.author}: ${request.body.message}`)
        this.app.minecraft.broadcastMessage({
          username: request.body.author,
          message: request.body.message, 
          guildRank: "BOT"
        })
        return response.status(200).json({
          success: true
        })
      }

      return response.status(409).json({
        success: false,
        reason: 'Minecraft client is unavailable at this time'
      })
    } catch (error) {
      this.app.log.error(error)

      return response.status(500).json({
        success: false,
        reason: 'An internal server error occurred'
      })
    }
  }

  invite(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild invite ${request.body.username}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }

  setRank(request, response) {
    try {
      return this.sendMinecraftChat(response, `/guild setrank ${request.body.username} ${request.body.rank}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response)
    }
  }
  //yonko made this, its probably shit
  message(request, response){
    try{
      if (this.app.minecraft.bot?.player){
        if (request.body.type == "Guild"){
            this.app.minecraft.bot.chat(`/gc ${request.body.author} [${request.body.guildRank}]: ${request.body.message} {${makeid(6)}}`)
            return response.status(200).json({
              success: true
            });
        } else if (request.body.type == "Officer"){
          this.app.minecraft.bot.chat(`/oc ${request.body.author} [${request.body.guildRank}]: ${request.body.message} {${makeid(6)}}`)
          return response.status(200).json({
            success: true
          });
        } else {
          return response.status(500).json({
            success: false,
            message: "Message type was not set"
          });
        }
        
      } else {
        return response.status(500).json({
          success: false,
          message: "Aria bridge is not online."
        });
      }
    } catch (error){
      console.error("Error:", error);
      return response.status(500).json({
        success: false,
        message: "An error occurred while processing the request."
      });
    }
  }

  command(request, response) {
    try {
      return this.sendMinecraftChat(response, `${request.body.message}`)
    } catch (error) {
      this.app.log.error(error)
      return this.internalError(response, 'An error occurred while processing the request.')
    }
  }
}




module.exports = ExpressManager
