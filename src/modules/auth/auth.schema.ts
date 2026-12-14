import * as Joi from 'joi'
import { bodyRequestUsernameRegex, bodyRequestPasswordRegex } from '../../constant'


export const bodyRegisterSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().max(255).required(),
    username: Joi.string().regex(bodyRequestUsernameRegex).trim().lowercase().required(),
    password: Joi.string().regex(bodyRequestPasswordRegex).required()
})

export const bodyLoginSchema = Joi.object({
    identifier: Joi.string().trim().lowercase().max(255).required(),
    password: Joi.string().regex(bodyRequestPasswordRegex).required()
})