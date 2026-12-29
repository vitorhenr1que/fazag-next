import { Mast } from '../Portal'
import { usePublicCourses } from '../Cursos/usePublicCourses'
export function Header(){const courses=usePublicCourses();return <Mast courses={courses}/>}