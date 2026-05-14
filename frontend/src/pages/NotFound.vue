<template>
  <div class="notfound">
    <h1>404</h1>
    <p>The page you are looking for does not exist.</p>
    <router-link to="/" class="btn">Back to Home</router-link>
  </div>
</template>

<script>
export default { name: "NotFound" };
</script>

<style scoped>
.notfound {
  text-align: center;
  padding: 100px 20px;
}
h1 {
  font-size: 80px;
  margin: 0;
  color: #e74c3c;
}
.btn {
  display: inline-block;
  background: #42b983;
  color: white;
  padding: 10px 20px;
  border-radius: 6px;
  text-decoration: none;
  margin-top: 20px;
}
.btn:hover {
  background: #2f9468;
}
</style>
