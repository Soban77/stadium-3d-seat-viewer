import {Component} from 'react';
export default class SceneBoundary extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div role="alert" className="absolute inset-0 grid place-items-center p-6 text-center text-sm">
  The 3D view could not start. Check that WebGL (hardware acceleration) is enabled, then reload.</div>:this.props.children}
}
