/* Matched-thread scalar OpenMP baselines; no fast-math. */
#include <math.h>
#include <stddef.h>
#include <omp.h>
#define MAX_THREADS 64
static int valid(const double *a,size_t n,const size_t *t,size_t k,double *out,int threads) {
    if(!a || !t || !out || !n || !k || threads<1 || threads>MAX_THREADS) return 0;
    for(size_t j=0;j<k;j++) if(t[j]>=n) return 0;
    return 1;
}
int score_parallel_global(const double *a,size_t n,const size_t *t,size_t k,double *out,int threads) {
    if(!valid(a,n,t,k,out,threads)) return -1;
    double m=-INFINITY,sum=0; int bad=0;
    #pragma omp parallel num_threads(threads) shared(m,sum,bad)
    {
        #pragma omp for reduction(max:m) reduction(|:bad)
        for(size_t i=0;i<n;i++) { if(!isfinite(a[i])) bad=1; else if(a[i]>m) m=a[i]; }
        if(!bad) {
            #pragma omp for reduction(+:sum)
            for(size_t i=0;i<n;i++) sum+=exp(a[i]-m);
        }
    }
    if(bad) return -1;
    double z=log(sum);
    for(size_t j=0;j<k;j++) out[j]=(a[t[j]]-m)-z;
    return 0;
}
int score_parallel_sharded(const double *a,size_t n,const size_t *t,size_t k,double *out,int threads) {
    if(!valid(a,n,t,k,out,threads)) return -1;
    double maxima[MAX_THREADS],sums[MAX_THREADS]; int bad=0,used=0;
    #pragma omp parallel num_threads(threads) reduction(|:bad)
    {
        int id=omp_get_thread_num(), count=omp_get_num_threads();
        #pragma omp single
        used=count;
        size_t base=n/(size_t)count,rem=n%(size_t)count;
        size_t start=(size_t)id*base+((size_t)id<rem?(size_t)id:rem);
        size_t width=base+((size_t)id<rem);
        double m=-INFINITY,sum=0;
        for(size_t i=start;i<start+width;i++) { if(!isfinite(a[i])) bad=1; else if(a[i]>m) m=a[i]; }
        if(!bad && width) for(size_t i=start;i<start+width;i++) sum+=exp(a[i]-m);
        maxima[id]=m; sums[id]=sum;
    }
    if(bad) return -1;
    double m=-INFINITY,sum=0;
    for(int i=0;i<used;i++) if(sums[i]>0 && maxima[i]>m) m=maxima[i];
    for(int i=0;i<used;i++) if(sums[i]>0) sum+=sums[i]*exp(maxima[i]-m);
    double z=log(sum);
    for(size_t j=0;j<k;j++) out[j]=(a[t[j]]-m)-z;
    return 0;
}
int scoring_actual_team(int threads) {
    int used=0;
    #pragma omp parallel num_threads(threads)
    {
        #pragma omp single
        used=omp_get_num_threads();
    }
    return used;
}
