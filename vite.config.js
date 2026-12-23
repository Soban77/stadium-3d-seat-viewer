import react from '@vitejs/plugin-react';

export default {
 plugins:[react()],
 build:{
  rollupOptions:{
   output:{
    manualChunks(id){
     const path=id.replaceAll('\\','/');
     if(path.includes('/node_modules/three/examples/'))return 'three-examples-vendor';
     if(path.includes('/node_modules/three/'))return 'three-vendor';
     if(path.includes('/node_modules/@react-three/'))return 'react-three-vendor';
    }
   }
  }
 }
};
