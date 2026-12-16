import type { Size, Vertex } from '../hooks/useForceSimulation';

// Familiar landmarks take priority over longer, more specialized names at map scale.
const landmarks = new Set([
  'flash_attn', 'kv_cache', 'mla', 'tensor_par', 'pipeline_par', 'zero3', 'nvlink',
  'triton', 'cuda_graphs', 'roofline', 'cuda_kernels', 'spec_decode', 'paged_attn', 'cont_batch',
  'vllm', 'sglang', 'deepspeed', 'fp8', 'int4', 'awq', 'transformer', 'moe', 'long_ctx',
  'cuda_stream_pipeline', 'nsys_profiling', 'ncu_profiling', 'gpu_arch',
]);

const shortNames: Record<string, string> = {
  gpu_arch: 'GPU Architecture', cuda_kernels: 'CUDA Kernels', int4: 'INT4',
  nsys_profiling: 'Nsight Systems', ncu_profiling: 'Nsight Compute',
  cuda_stream_pipeline: 'CUDA Streams', transformer: 'Transformer',
  gpudirect_rdma: 'GPUDirect RDMA',
  nvlink: 'NVLink', nccl_internals: 'NCCL',
  moe: 'MoE', zero3: 'ZeRO-3', dynamo_nixl: 'Dynamo & NIXL',
};
const measure = document.createElement('canvas').getContext('2d')!;
const widths = new Map<string, number>();
function textWidth(label: string) {
  if (!widths.has(label)) {
    measure.font = '550 12px "DM Sans", sans-serif';
    widths.set(label, Math.ceil(measure.measureText(label).width * 1.06));
  }
  return widths.get(label)!;
}

interface Box { left: number; top: number; right: number; bottom: number }

export function placeLabels(points: Vertex[], visible: Set<string>, size: Size, zoom: number, focus: string | null) {
  const boxes: Box[] = points.map(({ x, y, radius: r }) =>
    ({ left: x - r - 1, top: y - r - 1, right: x + r + 1, bottom: y + r + 1 }));
  const center = points.find(p => p.id === focus);
  if (center) {
    const half = textWidth(center.label) * .62;
    const top = center.y + center.radius + 8;
    boxes.push({ left: center.x - half, right: center.x + half, top, bottom: top + 22 });
  }
  const labels = new Map<string, { x: number; y: number; text: string }>();
  const score = (p: Vertex) => p.degree + (landmarks.has(p.id) ? 9 : 0) - p.label.length / 10;
  const ranked = points.filter(p => visible.has(p.id)).sort((a, b) => score(b) - score(a));
  // Give small clusters a chance to place a label before large ones consume the budget.
  const seen = new Set<string>();
  const ordered = ranked.map(p => {
    const first = !seen.has(p.cluster);
    seen.add(p.cluster);
    return { p, first };
  }).sort((a, b) => Number(b.first) - Number(a.first));
  const budget = Math.max(5, size.width * size.height / 30000 * Math.pow(zoom, 1.5));
  for (const { p } of ordered) {
    if (!focus && labels.size >= budget) break;
    const { x, y, radius: r, id } = p;
    if (id === focus || x < 0 || x > size.width || y < 0 || y > size.height) continue;
    const text = !focus && zoom < 1.4 ? shortNames[id] ?? p.label : p.label;
    const w = textWidth(text) / 2;
    const gap = r + (p.degree >= 8 ? 6 : 4);
    const options = [[0, gap + 7], [0, -gap - 7], [gap + w, 0], [-gap - w, 0]];
    if (focus) {
      const dir = x < size.width / 2 ? -1 : 1;
      const offset = Math.max(w + 6 - x, Math.min(size.width - w - 6 - x, 0));
      options.unshift([offset, (gap + 9) * (y < size.height / 2 ? -1 : 1)], [dir * (gap + w), 0]);
    }
    for (const [dx, dy] of options) {
      const left = x + dx - w, top = y + dy - 8;
      const right = left + w * 2, bottom = top + 16;
      if (left < 4 || right > size.width - 4 || top < 1 || bottom > size.height - 1) continue;
      if (boxes.some(b => b.left < right && b.right > left && b.top < bottom && b.bottom > top)) continue;
      labels.set(id, { x: dx, y: dy, text });
      boxes.push({ left: left - 9, right: right + 9, top: top - 6, bottom: bottom + 6 });
      break;
    }
  }
  return labels;
}
