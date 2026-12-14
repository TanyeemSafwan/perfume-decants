export default defineNuxtPlugin(() => {
  const { capture } = useAttribution()
  const router = useRouter()
  capture()
  router.afterEach(() => capture())
})
