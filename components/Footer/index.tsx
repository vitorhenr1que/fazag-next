import { Base } from '../Portal'
import { usePublicCourses } from '../Cursos/usePublicCourses'
import { Ouvidoria } from '../Ouvidoria'
export default function Footer(){const courses=usePublicCourses();return <Base courses={courses}><Ouvidoria className="plain"/></Base>}