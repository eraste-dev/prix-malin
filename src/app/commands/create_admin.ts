import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class CreateAdmin extends BaseCommand {
  static commandName = 'admin:create'
  static description = 'Crée un compte du back-office'
  static options: CommandOptions = { startApp: true }

  async run() {
    const { default: User } = await import('#models/user')
    const email = await this.prompt.ask('E-mail', {
      validate: (value) => /^\S+@\S+\.\S+$/.test(value) || 'E-mail invalide',
    })
    const password = await this.prompt.secure('Mot de passe (12 caractères minimum)', {
      validate: (value) =>
        (value.length >= 12 && value.length <= 128) || 'Entre 12 et 128 caractères',
    })
    if (await User.findBy('email', email)) {
      this.logger.error('Ce compte existe déjà')
      this.exitCode = 1
      return
    }
    await User.create({ email, password, fullName: null })
    this.logger.success('Compte créé')
  }
}
