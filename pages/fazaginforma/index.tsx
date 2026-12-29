import {Journal} from '../../components/Portal'
import {getClient} from '../../services/prismic'
import Head from 'next/head'
export default function FazagInforma({posts}:any){
 return <main><Head><title>Notícias | UNIFAZAG</title></Head><Journal posts={posts}/></main>
}
export const getStaticProps = async () => {

    const response = await getClient().getByType('posts', {
        orderings: {
            field: 'document.first_publication_date',
            direction: 'desc'
          },
          pageSize: 9
    })
    const posts = response.results.map(post => {
        return {
            id: post.uid,
            title: post.data.title,
            content: post.data.content.find((index: {type: string}) => index.type === 'paragraph')?.text ?? '',
            image: post.data.image.url,
            author: post.data.author,
            updatedAt: new Date(post.last_publication_date).toLocaleDateString('pt-br', {day: "2-digit", month: "long", year: "numeric"})
        }
    })

    return {
        props: {
            posts: posts,
            response: response
        }
    }
}