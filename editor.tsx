import React from 'react'
import Editor,{loader} from '@monaco-editor/react'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import Worker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
;(self as any).MonacoEnvironment={getWorker:()=>new Worker()}
loader.config({monaco:monaco as any})
export default function Code({value,change}){return <Editor height="320px" theme="vs-dark" value={value} onChange={v=>change(v||'')} options={{minimap:{enabled:false},fontSize:14,wordWrap:'on',automaticLayout:true}}/>}
