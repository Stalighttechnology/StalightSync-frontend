const Loader = () => {
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-50">
      <div className="inline-flex items-center justify-center">
        <div className="h-8 w-8 border-4 border-gray-200 border-t-purple-600 rounded-full animate-spin"></div>
      </div>
    </div>
  )
}

export default Loader