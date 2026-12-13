/* Stronger scalar baseline: one global normalization for all targets. */
#include <math.h>
#include <stddef.h>
int score_global(const double *logits,size_t n,size_t shard,
                 const size_t *targets,size_t k,double *out) {
    (void)shard;
    if (!logits || !targets || !out || !n || !shard || !k) return -1;
    for (size_t j=0;j<k;j++) if(targets[j]>=n) return -1;
    double m=-INFINITY;
    for(size_t i=0;i<n;i++) {
        if(!isfinite(logits[i])) return -1;
        if(logits[i]>m) m=logits[i];
    }
    double sum=0.0;
    for(size_t i=0;i<n;i++) sum+=exp(logits[i]-m);
    double z=log(sum);
    for(size_t j=0;j<k;j++) out[j]=(logits[targets[j]]-m)-z;
    return 0;
}
