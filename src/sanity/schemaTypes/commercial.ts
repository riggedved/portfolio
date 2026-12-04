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
            description: 'Link to the post on X, e.g. https://x.com/yourname/status/1234567890. The video plays in X’s player.',
            validation: (rule) =>
                rule.required().custom((url) =>
                    !url || /\/status\/\d+/.test(url) ? true : 'Paste the link to a specific post (it contains /status/…)'
                ),
        }),
        defineField({
            name: 'thumbnail',
            title: 'Thumbnail (optional)',
            type: 'image',
            description: 'Leave empty to use the video cover from the X post automatically. Upload one only to override it.',
            options: { hotspot: true },
        }),
        defineField({
            name: 'order',
            title: 'Display Order',
            type: 'number',
            description: 'Lower numbers appear first',
        }),
    ],
    preview: {
        select: { title: 'title', media: 'thumbnail' },
    },
});
