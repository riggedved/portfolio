import { type SchemaTypeDefinition } from 'sanity'
import { devProjectType } from './devProject'
import { filmType } from './film'
import { commercialType } from './commercial'
import { siteSettingsType } from './siteSettings'
import { highlightType } from './highlight'
import { experienceType } from './experience'
import { educationType } from './education'
import { skillType } from './skill'
import { aboutPageType } from './aboutPage'
import { filmRecommendationType } from './filmRecommendation'
import { problemSolvingType } from './problemSolving'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    devProjectType,
    filmType,
    commercialType,
    siteSettingsType,
    highlightType,
    experienceType,
    educationType,
    skillType,
    problemSolvingType,
    aboutPageType,
    filmRecommendationType,
  ],
}
