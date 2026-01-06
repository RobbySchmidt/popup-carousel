<template>
  <div class="relative">
    <Carousel 
      @init-api="setApi"
      class="w-full"
      role="region"
      aria-label="Bildvorschau Galerie"
      aria-roledescription="carousel"
      aria-live="polite"
      :opts="{
        align: 'start',
        loop: true,
      }">
      <CarouselContent class="-ml-3">
        <CarouselItem 
          v-for="(item, index) in items" 
          :key="index"
          role="group"
          :aria-roledescription="'Bild'"
          :aria-label="`Bild ${index + 1} von ${totalCount}`"
          class="md:basis-1/2 xl:basis-1/3 pl-3 xl:cursor-pointer">

          <!-- Desktop: clickable opens modal -->
          <template v-if="width > 768">
            <button 
              @click="handleImageClick(index)"
              type="button"
              class="xl:cursor-pointer">
              <img
                :src="item"
                width="1920"
                height="1280"
                alt=""
                class="block w-full overflow-hidden"
              />
            </button>
          </template>

          <!-- Mobile: static images -->
          <template v-else>
            <img
              :src="item"
              width="1920"
              height="1280"
              alt=""
              class="block w-full overflow-hidden"
            />
          </template>
        </CarouselItem>
      </CarouselContent>
      <CarouselPrevious class="[&_svg]:text-black -bottom-10"/>
      <CarouselNext class="[&_svg]:text-black -bottom-10"/>
    </Carousel>
  

    <div class="pt-3 pb-4 text-center">
      Bild {{ current }} von {{ totalCount }}
    </div>

    <div class="absolute bottom-5 right-4 gap-2 items-center hidden md:flex">
      <ZoomIn />
      auf Bild klicken
    </div>

    <!-- Single Dialog outside v-for -->
    <Dialog 
      v-model:open="dialogOpen"
      aria-label="Bildansicht">
      <DialogContent
        role="dialog" 
        aria-modal="true"
        aria-label="Bildanzeige im Vollbild">
        <Carousel
          class="w-full relative"
          role="region"
          aria-label="Bildanzeige Vollbild Galerie"
          aria-roledescription="carousel"
          aria-live="polite"
          @init-api="setDialogApi"
          :opts="{
            align: 'start',
            loop: true,
            startIndex: selectedIndex
          }">
          <CarouselContent>
            <CarouselItem
              v-for="(item, i) in items"
              :key="i"
              :aria-roledescription="'Bild'"
              role="group"
              :aria-label="`Bild ${i + 1} von ${totalCount}`"
              class="md:basis-full">
              <img
                :src="item"
                width="1920"
                height="1280"
                alt=""
                class="block w-full overflow-hidden"
              />
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <div class="mx-auto absolute -bottom-9 left-1/2 -translate-x-1/2 text-white">
          {{ current }}/{{ totalCount }}
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
  import { useWindowSize } from '@vueuse/core'
  import type { CarouselApi } from '@/components/carousel'
  import { watchOnce } from '@vueuse/core'
  import { ZoomIn } from "lucide-vue-next"

  const { width } = useWindowSize()

  const props = defineProps({
    id: String,
    index: Number,
    collection: String
  })
 
  const { path } = useRoute()
  
  const items = [
    'https://picsum.photos/1920/1080?random=1',
    'https://picsum.photos/1920/1080?random=2',
    'https://picsum.photos/1920/1080?random=3',
    'https://picsum.photos/1920/1080?random=4',
    'https://picsum.photos/1920/1080?random=5',
    'https://picsum.photos/1920/1080?random=6'
  ]

  const dialogOpen = ref(false)
  const selectedIndex = ref(0)


  const handleImageClick = (index: number) => {
    selectedIndex.value = index
    dialogOpen.value = true
  }


  const api = ref<CarouselApi>()
  const totalCount = ref(0)
  const current = ref(0)


  function setApi(val: CarouselApi) {
    api.value = val
  }

  const dialogApi = ref<CarouselApi | null>(null)
  let dialogUnsubscribe: (() => void) | null = null

  function setDialogApi(val: CarouselApi) {
    if (dialogUnsubscribe) {
      try { dialogUnsubscribe() } catch (e) { /* ignore */ }
      dialogUnsubscribe = null
    }

    dialogApi.value = val

    if (!val) return

    totalCount.value = val.scrollSnapList().length
    current.value = val.selectedScrollSnap() + 1

    const maybeUnsub = val.on?.('select', () => {
      current.value = val.selectedScrollSnap() + 1
    })
    if (typeof maybeUnsub === 'function') {
      dialogUnsubscribe = maybeUnsub
    } else {
      dialogUnsubscribe = () => {
        try {
          if (typeof val.off === 'function') {
            val.off('select')
          }
        } catch (e) {}
      }
    }
  }

  watch(dialogOpen, (open) => {
    if (open) {
      if (dialogApi.value) {
        try {
          if (typeof dialogApi.value.scrollTo === 'function') {
            dialogApi.value.scrollTo(selectedIndex.value)
          } else if (typeof dialogApi.value.moveTo === 'function') {
            dialogApi.value.moveTo(selectedIndex.value)
          }
        } catch (e) {}
        totalCount.value = dialogApi.value.scrollSnapList().length
        current.value = dialogApi.value.selectedScrollSnap() + 1
      }
    } else {
      if (dialogUnsubscribe) {
        try { dialogUnsubscribe() } catch (e) {}
        dialogUnsubscribe = null
      }
    }
  })

  watchOnce(api, (api) => {
    if (!api) return
      totalCount.value = api.scrollSnapList().length
      current.value = api.selectedScrollSnap() + 1
      api.on('select', () => {
      current.value = api.selectedScrollSnap() + 1
      })
    })

    watch(dialogApi, (dialog) => {
  if (!dialog) return

  dialog.on("select", () => {
    const newIndex = dialog.selectedScrollSnap()

    current.value = newIndex + 1

    if (api.value && typeof api.value.scrollTo === "function") {
      api.value.scrollTo(newIndex)
    }
  })
})
</script>