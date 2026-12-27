import { getMaterialHierarchy } from '../../action'
import { findCategoryNode, findCategoryPath } from '../../utils/categoryTree'
import MaterialsCategoryContent from './Content'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }) {
    const { id } = await params
    try {
        const hierarchy = await getMaterialHierarchy()
        const path = id === 'unlisted' ? null : findCategoryPath(hierarchy, id)
        const categoryName = id === 'unlisted'
            ? 'Unlisted Materials'
            : path?.[path.length - 1]?.title

        const title = categoryName ? `${categoryName} Materials | MeroUni` : 'Study Materials | MeroUni'
        const description = `Browse and download ${categoryName || 'study'} materials, notes, and resources on MeroUni.`

        return {
            title: title,
            description: description,
            openGraph: {
                title: title,
                description: description,
                url: `https://merouni.com/materials/category/${id}`,
                type: 'website',
                siteName: 'MeroUni'
            },
            twitter: {
                card: 'summary',
                title: title,
                description: description,
            }
        }
    } catch (error) {
        return { title: 'Study Materials | MeroUni' }
    }
}

export default async function MaterialsCategoryPage({ params, searchParams }) {
    const { id } = await params
    const { tab } = await searchParams
    const initialTab = tab === 'premium' ? 'premium' : 'free'

    let hierarchy = []
    try {
        hierarchy = await getMaterialHierarchy()
    } catch (error) {
        console.error('Error fetching material hierarchy:', error)
    }

    const breadcrumbs = id === 'unlisted'
        ? [{ id: 'unlisted', title: 'Other Materials' }]
        : findCategoryPath(hierarchy, id)

    if (!breadcrumbs) {
        notFound()
    }

    const current = breadcrumbs[breadcrumbs.length - 1]
    const subcategories = id === 'unlisted'
        ? []
        : (findCategoryNode(hierarchy, id)?.subcategories || [])

    return (
        <MaterialsCategoryContent
            key={id}
            categoryIdFromUrl={id}
            initialCategoryName={current.title}
            breadcrumbs={breadcrumbs}
            initialSubcategories={subcategories}
            initialTab={initialTab}
        />
    )
}
