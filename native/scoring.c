/* Stable full-vocabulary target scoring. Educational native CPU kernel. */
#include <math.h>
#include <stddef.h>
#include <stdint.h>
typedef struct { double maximum, sum; } normalizer;
static normalizer merge(normalizer a, normalizer b) {
    if (a.sum == 0.0) return b;
    if (b.sum == 0.0) return a;
    double m = fmax(a.maximum,b.maximum);
    return (normalizer){m,a.sum*exp(a.maximum-m)+b.sum*exp(b.maximum-m)};
}
/* Reject nonfinite logits and invalid targets. No allocation or global state. */
int score_targets(const double *logits, size_t n, size_t shard,
                  const size_t *targets, size_t k, double *out) {
    if (!logits || !targets || !out || n==0 || shard==0 || k==0) return -1;
    for (size_t j=0;j<k;j++) if (targets[j]>=n) return -1;
    normalizer total={0.0,0.0};
    for (size_t start=0;start<n;) {
        size_t width=shard<n-start?shard:n-start;
        double m=-INFINITY;
        for (size_t i=0;i<width;i++) {
            double v=logits[start+i];
            if (!isfinite(v)) return -1;
            if (v>m) m=v;
        }
        double sum=0.0;
        for (size_t i=0;i<width;i++) sum+=exp(logits[start+i]-m);
        total=merge(total,(normalizer){m,sum});
        start+=width;
    }
    double logsum=log(total.sum);
    for (size_t j=0;j<k;j++) out[j]=(logits[targets[j]]-total.maximum)-logsum;
    return 0;
}
/* Deliberately repeats full normalization for each requested target. */
int score_repeated(const double *logits,size_t n,size_t shard,
                   const size_t *targets,size_t k,double *out) {
    if (!logits || !targets || !out || n==0 || shard==0 || k==0) return -1;
    for (size_t j=0;j<k;j++) if (targets[j]>=n) return -1;
    for (size_t j=0;j<k;j++) if(score_targets(logits,n,shard,targets+j,1,out+j)) return -1;
    return 0;
}
