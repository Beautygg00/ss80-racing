import * as T from 'three'
import {buildHead} from './character.js'
export async function build(q){
 const g=new T.Group()
 if(q.get('live'))g.add(await buildHead(q.get('live'),{live:true}))
 return g
}
