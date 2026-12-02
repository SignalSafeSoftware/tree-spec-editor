import React from 'react';
import {afterEach,it,expect,vi} from 'vitest';
import type {EditorNode,EditorTree} from '@signalsafe/tree-spec-editor-core';
import NodeResponseFields from '../../src/panels/inspector/NodeResponseFields';
import ChoiceResponseMatch from '../../src/panels/inspector/ChoiceResponseMatch';
import ChoiceEditorList from '../../src/panels/inspector/ChoiceEditorList';
import {TestRenderer,act} from '../reactTestRenderer';
let renderer:ReturnType<typeof TestRenderer.create>|undefined;
function view(){if(!renderer)throw new Error('Not rendered');return renderer;}
afterEach(()=>{if(renderer)act(()=>renderer?.unmount());renderer=undefined;});
function node():EditorNode{return {id:'q',type:'prompt',prompt:'Choose',response:{type:'multiple',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}]},choices:[{id:'r',label:'Route',match:{selected:['a']}},{id:'f',label:'Fallback',match:{otherwise:true}},{id:'x',label:'Other',match:{selected:['c']}}]};}
it('switches response types while preserving edge IDs and supplies add/edit/remove option actions',()=>{
 const update=vi.fn();let value=node();delete value.response;act(()=>{renderer=TestRenderer.create(React.createElement(NodeResponseFields,{node:value,disabled:false,update}));});
 act(()=>view().root.findByType('select').props.onChange({target:{value:'multiple'}}));
 expect(update.mock.lastCall?.[0].choices.map((choice:{id:string})=>choice.id)).toEqual(['r','f','x']);expect(update.mock.lastCall?.[0].choices[2].match).toEqual({otherwise:true});
 value=node();act(()=>view().update(React.createElement(NodeResponseFields,{node:value,disabled:false,update})));
 act(()=>view().root.findAllByType('input')[1].props.onChange({target:{value:'Edited B'}}));expect(update.mock.lastCall?.[0].response.options[1].label).toBe('Edited B');
 const remove=view().root.findAllByType('button').find(item=>item.props['aria-label']==='Remove option 2');expect(remove).toBeDefined();act(()=>remove?.props.onClick());expect(update.mock.lastCall?.[0].response.options).toHaveLength(2);
 const add=view().root.findAllByType('button').find(item=>item.children.includes('Add answer option'));act(()=>add?.props.onClick());expect(update.mock.lastCall?.[0].response.options).toHaveLength(4);
 act(()=>view().root.findByType('select').props.onChange({target:{value:'single'}}));expect(update.mock.lastCall?.[0].choices.every((choice:{match?:unknown})=>choice.match===undefined)).toBe(true);
});
it('disables published controls and guards options referenced by a rule',()=>{
 const value=node();act(()=>{renderer=TestRenderer.create(React.createElement(NodeResponseFields,{node:value,disabled:true,update:vi.fn()}));});
 expect(view().root.findByType('fieldset').props.disabled).toBe(true);expect(view().root.findByType('select').props.disabled).toBe(true);
 expect(view().root.findAllByType('button').find(item=>item.props['aria-label']==='Remove option 1')?.props.disabled).toBe(true);
});
it('edits exact sets and moves the fallback without modifying route identity',()=>{
 const value=node();const update=vi.fn();act(()=>{renderer=TestRenderer.create(React.createElement(ChoiceResponseMatch,{node:value,choice:value.choices[0],disabled:false,update}));});
 act(()=>view().root.findAllByType('input')[2].props.onChange({target:{checked:true}}));expect(update.mock.lastCall?.[0].choices[0].match).toEqual({selected:['a','b']});
 act(()=>view().root.findAllByType('input')[1].props.onChange({target:{checked:false}}));expect(update.mock.lastCall?.[0].choices[0].match).toEqual({selected:[]});
 act(()=>view().root.findAllByType('input')[0].props.onChange({target:{checked:true}}));expect(update.mock.lastCall?.[0].choices[0].match).toEqual({otherwise:true});expect(update.mock.lastCall?.[0].choices[1].match).toEqual({selected:[]});expect(update.mock.lastCall?.[0].choices[2].match).toEqual({selected:['c']});
 act(()=>view().root.findAllByType('input')[0].props.onChange({target:{checked:false}}));expect(update.mock.lastCall?.[0].choices[0].match).toEqual({selected:[]});
 act(()=>view().update(React.createElement(ChoiceResponseMatch,{node:value,choice:value.choices[1],disabled:true,update})));expect(view().root.findAllByType('input')).toHaveLength(1);expect(view().root.findByType('fieldset').props.disabled).toBe(true);
 value.choices[0]={id:'r',label:''};act(()=>view().update(React.createElement(ChoiceResponseMatch,{node:value,choice:value.choices[0],disabled:false,update})));expect(view().root.findByType('legend').children.join('')).toContain('r');
 delete value.response;act(()=>view().update(React.createElement(ChoiceResponseMatch,{node:value,choice:value.choices[0],disabled:false,update})));expect(view().toJSON()).toBeNull();
});
it('labels the outgoing choice collection as Routes for multiple selection',()=>{
 const value=node();const tree:EditorTree={start_node:'q',nodes:{q:value},transitions:[]};act(()=>{renderer=TestRenderer.create(React.createElement(ChoiceEditorList,{tree,selectedNode:value,focusChoiceId:null,isPublished:false,onUpdateSelectedNode:vi.fn(),onAddChoice:vi.fn(),onDeleteChoice:vi.fn(),onSetChoiceTarget:vi.fn(),onSetChoiceOutcome:vi.fn(),outcomeOptions:[],hideOutcomeField:false}));});
 expect(view().root.findAllByType('span').some(item=>item.children.includes('Routes'))).toBe(true);
});
