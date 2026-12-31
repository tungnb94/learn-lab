LAB.subject({
  "id": "gpu",
  "title": "GPUs and CUDA",
  "glyph": "▦",
  "color": "#3f7a4b",
  "blurb": "Why a GPU is fast, and when it is not: threads, warps, memory and bandwidth, the CUDA programming model, one kernel made fast step by step, the parallel patterns behind rolling statistics and ranks, random numbers and Monte Carlo, backtest statistics, and what deep-learning libraries do with the card. The aim is to explain a kernel and predict its time, then measure it on an RTX 3060; the code is given.",
  "roadmap": "Skill Roadmap — Stage H (H.2 CUDA, H.3 GPU for ML)",
  "course": { "name": "NVIDIA, CUDA Programming Guide", "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/", "note": "free, the reference for modules 1–2. Module 3 follows Boehm's matrix-multiply tutorial, module 4 GPU Gems 3 ch. 39 and Blelloch, module 6 the FlashAttention papers and the PyTorch and Triton documentation. Hwu, Kirk & El Hajj, Programming Massively Parallel Processors, is a good paid companion" },
  "modules": ["gpu-machine", "gpu-cuda", "gpu-matmul", "gpu-patterns", "gpu-quant", "gpu-dl"],
  "planned": {
    "gpu-machine": "How a GPU gets its speed",
    "gpu-cuda": "The CUDA programming model",
    "gpu-matmul": "One kernel made fast: matrix multiply",
    "gpu-patterns": "Parallel patterns",
    "gpu-quant": "Numbers, randomness and quant workloads",
    "gpu-dl": "GPUs for deep learning"
  }
});
