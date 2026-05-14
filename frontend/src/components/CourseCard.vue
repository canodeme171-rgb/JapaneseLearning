<template>
  <div class="card">
    <img src="https://placehold.co/300x180" alt="course" />
    <h3>{{ title }}</h3>
    <p>{{ description }}</p>
    <p class="price">{{ price }} VND</p>
    <button>Enroll Now</button>
  </div>
</template>

<script>
export default {
  props: ["title", "description", "price"],
};
</script>

<style>
.card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  width: 300px;
  padding: 15px;
  text-align: center;
  box-shadow: 0 3px 6px rgba(0,0,0,0.1);
}
.card img {
  width: 100%;
  border-radius: 8px;
}
.price {
  color: #e60073;
  font-weight: bold;
}
button {
  background: #ff4da6;
  border: none;
  padding: 8px 16px;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}
button:hover {
  background: #e63e90;
}
</style>
