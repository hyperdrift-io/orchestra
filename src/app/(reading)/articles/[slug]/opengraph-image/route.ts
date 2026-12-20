import Image from '@/components/ArticleOg';
import { visibleArticles } from '@/lib/article-catalogue';
export const revalidate=86400;
// Prerendered beside the article, so the indexing seal binds the exact card bytes a release serves.
export const generateStaticParams = () => visibleArticles().map(({ slug }) => ({ slug }));
export async function GET(_request:Request,context:{params:Promise<{slug:string}>}){return Image(context)}
