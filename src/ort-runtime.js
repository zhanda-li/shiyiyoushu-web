// The static host serves .mjs as binary. Load the same modules via .js URLs,
// including the worker glue imported by ONNX Runtime itself.
export async function loadOrt(base=document.baseURI){
  const dir=new URL('./vendor/ort/',base);
  const ort=await import(new URL('ort.wasm.min.js',dir).href);
  ort.env.wasm.wasmPaths={
    mjs:new URL('ort-wasm-simd-threaded.js',dir).href,
    wasm:new URL('ort-wasm-simd-threaded.wasm',dir).href
  };
  ort.env.wasm.numThreads=1;
  return ort;
}
