import { defineField, defineType } from 'sanity';

export const commercialType = defineType({
    name: 'commercial',
    title: 'Commercials',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            description: 'Only used to find it in Studio — not shown on the site.',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'xPostUrl',
            title: 'X Post URL',
            type: 'url',
            description: 'Link to the post on X, e.g. https://x.com/yourname/status/1234567890. The post (with its video) is shown on the site.',
            validation: (rule) =>
                rule.required().custom((url) =>
                    !url || /\/status\/\d+/.test(url) ? true : 'Paste the link to a specific post (it contains /status/…)'
                ),
        }),
        defineField({
            name: 'order',
            title: 'Display Order',
            type: 'number',
            description: 'Lower numbers appear first',
        }),
    ],
    preview: {
        select: { title: 'title', subtitle: 'xPostUrl' },
    },
});
