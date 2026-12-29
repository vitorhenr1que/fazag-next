import { Home } from '../Portal'
import { usePublicCourses } from '../Cursos/usePublicCourses'
import { ReactNode } from 'react'
import type { PostsProps } from '../../pages'
import type { HomeBanner } from '../../types/homeBanners'
export default function HomeMain({posts,children,banners}:{posts:PostsProps['posts'][];children:ReactNode;banners:HomeBanner[]}){
 const courses=usePublicCourses()
 return <Home courses={courses} posts={posts} banners={banners}>{children}</Home>
}
