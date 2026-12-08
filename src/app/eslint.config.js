import { configApp } from '@adonisjs/eslint-config'
import { react } from '@adonisjs/eslint-config/react'

export default [{ ignores: ['web/**', 'domain/**', 'public/**', 'build/**', '.adonisjs/**'] }, ...configApp(...react)]
